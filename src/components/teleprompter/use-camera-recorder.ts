"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

export type CameraStatus = "off" | "starting" | "on" | "error";

export interface RecordedClip {
  url: string;
  ext: "mp4" | "webm";
  bytes: number;
}

const MIME_CANDIDATES = [
  "video/mp4",
  "video/webm;codecs=vp9,opus",
  "video/webm;codecs=vp8,opus",
  "video/webm",
];

function pickMimeType(): string | undefined {
  if (typeof MediaRecorder === "undefined") return undefined;
  return MIME_CANDIDATES.find((type) => MediaRecorder.isTypeSupported(type));
}

const subscribeNothing = () => () => {};

function describeError(error: unknown, what: string): string {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "NotAllowedError" || name === "SecurityError") {
    return `Your browser blocked the ${what}. Allow it in the address bar, then try again.`;
  }
  if (name === "NotFoundError" || name === "OverconstrainedError") {
    return `No ${what} was found on this device.`;
  }
  if (name === "NotReadableError") {
    return `Another app is using your ${what}. Close it and try again.`;
  }
  return `The ${what} could not start.`;
}

/**
 * Webcam preview and local recording for the free teleprompter. The camera
 * stream and the recording stay in this tab: nothing is uploaded, and the file
 * only exists as a blob URL until the visitor downloads or discards it.
 */
export function useCameraRecorder() {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [status, setStatus] = useState<CameraStatus>("off");
  const [error, setError] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [clip, setClip] = useState<RecordedClip | null>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const micRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const clipUrlRef = useRef<string | null>(null);

  // False on the server and during hydration, so the first paint matches.
  const canRecord = useSyncExternalStore(
    subscribeNothing,
    () => pickMimeType() !== undefined,
    () => false,
  );
  const canUseCamera = useSyncExternalStore(
    subscribeNothing,
    () => !!navigator.mediaDevices?.getUserMedia,
    () => false,
  );

  const revokeClip = useCallback(() => {
    if (clipUrlRef.current) URL.revokeObjectURL(clipUrlRef.current);
    clipUrlRef.current = null;
    setClip(null);
  }, []);

  const stopCamera = useCallback(() => {
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") recorder.stop();
    streamRef.current?.getTracks().forEach((track) => track.stop());
    micRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    micRef.current = null;
    setStream(null);
    setStatus("off");
  }, []);

  const startCamera = useCallback(async (): Promise<MediaStream | null> => {
    if (streamRef.current) return streamRef.current;
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus("error");
      setError("This browser cannot open a camera.");
      return null;
    }
    setStatus("starting");
    setError(null);
    try {
      const next = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });
      streamRef.current = next;
      setStream(next);
      setStatus("on");
      return next;
    } catch (cause) {
      setStatus("error");
      setError(describeError(cause, "camera"));
      return null;
    }
  }, []);

  const startRecording = useCallback(async (): Promise<boolean> => {
    const mimeType = pickMimeType();
    if (!mimeType) {
      setError("This browser cannot record video. Try Chrome, Edge or Safari.");
      return false;
    }
    const video = await startCamera();
    if (!video) return false;
    try {
      micRef.current?.getTracks().forEach((track) => track.stop());
      micRef.current = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
      });
    } catch (cause) {
      setError(describeError(cause, "microphone"));
      return false;
    }
    revokeClip();
    const combined = new MediaStream([
      ...video.getVideoTracks(),
      ...micRef.current.getAudioTracks(),
    ]);
    const recorder = new MediaRecorder(combined, { mimeType });
    chunksRef.current = [];
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunksRef.current.push(event.data);
    };
    recorder.onstop = () => {
      micRef.current?.getTracks().forEach((track) => track.stop());
      micRef.current = null;
      setRecording(false);
      const blob = new Blob(chunksRef.current, { type: mimeType });
      chunksRef.current = [];
      if (blob.size === 0) return;
      const url = URL.createObjectURL(blob);
      clipUrlRef.current = url;
      setClip({
        url,
        ext: mimeType.startsWith("video/mp4") ? "mp4" : "webm",
        bytes: blob.size,
      });
    };
    recorder.start(1000);
    recorderRef.current = recorder;
    setError(null);
    setRecording(true);
    return true;
  }, [revokeClip, startCamera]);

  const stopRecording = useCallback(() => {
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") recorder.stop();
    recorderRef.current = null;
  }, []);

  useEffect(
    () => () => {
      const recorder = recorderRef.current;
      if (recorder && recorder.state !== "inactive") {
        recorder.onstop = null;
        recorder.stop();
      }
      streamRef.current?.getTracks().forEach((track) => track.stop());
      micRef.current?.getTracks().forEach((track) => track.stop());
      if (clipUrlRef.current) URL.revokeObjectURL(clipUrlRef.current);
    },
    [],
  );

  return {
    stream,
    status,
    error,
    recording,
    clip,
    canRecord,
    canUseCamera,
    startCamera,
    stopCamera,
    startRecording,
    stopRecording,
    discardClip: revokeClip,
  };
}
