"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Camera,
  CameraOff,
  Circle,
  Download,
  FlipHorizontal2,
  Maximize2,
  Minimize2,
  Minus,
  Pause,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Square,
  Trash2,
} from "lucide-react";

import {
  COUNTDOWNS,
  DEFAULT_SETTINGS,
  FONT_MAX,
  FONT_MIN,
  FONT_STEP,
  SAMPLE_SCRIPT,
  SPEED_MAX,
  SPEED_MIN,
  SPEED_STEP,
  STORAGE_KEY,
  WIDTH_PERCENT,
  clamp,
  countWords,
  formatDuration,
  parseStored,
  pixelsPerSecond,
  secondsRemaining,
  serializeState,
  type PrompterSettings,
  type PrompterTheme,
  type PrompterWidth,
} from "@/lib/teleprompter/free-tool";

import { useCameraRecorder } from "./use-camera-recorder";
import styles from "./free-teleprompter.module.css";

type Mode = "edit" | "prompt";

/** Where on the screen the line being read sits, as a share of its height. */
const GUIDE_AT = 0.4;

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  return tag === "TEXTAREA" || tag === "SELECT" || tag === "INPUT";
}

function megabytes(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function FreeTeleprompter() {
  const [script, setScript] = useState(SAMPLE_SCRIPT);
  const [settings, setSettings] = useState<PrompterSettings>(DEFAULT_SETTINGS);
  const [mode, setMode] = useState<Mode>("edit");
  const [playing, setPlaying] = useState(false);
  const [countdownLeft, setCountdownLeft] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [finished, setFinished] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [idle, setIdle] = useState(false);
  const [viewHeight, setViewHeight] = useState(0);
  const [restored, setRestored] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const camera = useCameraRecorder();

  const shellRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const posRef = useRef(0);
  const assignedRef = useRef(0);
  const settingsRef = useRef(settings);
  const wordsRef = useRef(0);
  const idleTimer = useRef<number | undefined>(undefined);
  const nativeFullscreen = useRef(false);

  const words = useMemo(() => countWords(script), [script]);

  useEffect(() => {
    settingsRef.current = settings;
    wordsRef.current = words;
  }, [settings, words]);

  const update = useCallback(
    (patch: Partial<PrompterSettings>) =>
      setSettings((current) => ({ ...current, ...patch })),
    [],
  );

  /* Restore what this browser saved last time. Runs once after hydration. */
  useEffect(() => {
    const saved = parseStored(window.localStorage.getItem(STORAGE_KEY));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from localStorage after hydration
    if (saved.script !== undefined) setScript(saved.script);
    if (saved.settings) {
      setSettings(saved.settings);
    } else if (window.matchMedia("(max-width: 640px)").matches) {
      // A first visit on a phone starts with text that fits the screen.
      setSettings((current) => ({ ...current, fontSize: 32, width: "wide" }));
    }
    setRestored(true);
  }, []);

  /* Save locally. The script never leaves this browser. */
  useEffect(() => {
    if (!restored) return;
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(
          STORAGE_KEY,
          serializeState({ script, settings }),
        );
      } catch {
        /* Storage can be full or blocked. The tool still works. */
      }
    }, 300);
    return () => window.clearTimeout(timer);
  }, [restored, script, settings]);

  /* Track the prompter window's height so the lead-in space scales with it. */
  const viewportRefCallback = useCallback((node: HTMLDivElement | null) => {
    viewportRef.current = node;
  }, []);
  useLayoutEffect(() => {
    const node = viewportRef.current;
    if (!node || mode !== "prompt") return;
    const observer = new ResizeObserver(() => setViewHeight(node.clientHeight));
    observer.observe(node);
    setViewHeight(node.clientHeight);
    return () => observer.disconnect();
  }, [mode, fullscreen]);

  const textHeight = useCallback(() => textRef.current?.offsetHeight ?? 0, []);

  /* Keep the same place in the script when the text re-wraps. */
  const progressRef = useRef(0);
  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport || mode !== "prompt") return;
    const target = progressRef.current * textHeight();
    posRef.current = target;
    viewport.scrollTop = target;
    assignedRef.current = viewport.scrollTop;
  }, [mode, settings.fontSize, settings.width, viewHeight, textHeight]);

  const syncProgress = useCallback(() => {
    const height = textHeight();
    const next = height > 0 ? clamp(posRef.current / height, 0, 1) : 0;
    progressRef.current = next;
    setProgress(next);
  }, [textHeight]);

  /* The scroll loop. Speed comes from the text's real height and word count,
     so the words-per-minute figure holds at every font size. */
  useEffect(() => {
    if (!playing || mode !== "prompt") return;
    let frame = 0;
    let last = performance.now();
    let lastReport = 0;
    const tick = (now: number) => {
      const viewport = viewportRef.current;
      const height = textHeight();
      if (viewport && height > 0) {
        const dt = Math.min(0.1, (now - last) / 1000);
        const speed = pixelsPerSecond(
          settingsRef.current.speed,
          height,
          wordsRef.current,
        );
        const end = Math.max(0, viewport.scrollHeight - viewport.clientHeight);
        posRef.current = Math.min(end, posRef.current + speed * dt);
        viewport.scrollTop = posRef.current;
        assignedRef.current = viewport.scrollTop;
        if (now - lastReport > 100) {
          lastReport = now;
          syncProgress();
        }
        if (posRef.current >= end) {
          syncProgress();
          setPlaying(false);
          setFinished(true);
          setAnnouncement("Finished. You reached the end of the script.");
          return;
        }
      }
      last = now;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, mode, syncProgress, textHeight]);

  /* A person scrolling by hand (wheel, touch, scrollbar) moves the reading
     position with them. */
  const onViewportScroll = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    if (Math.abs(viewport.scrollTop - assignedRef.current) > 1.5) {
      posRef.current = viewport.scrollTop;
      assignedRef.current = viewport.scrollTop;
      setFinished(false);
      syncProgress();
    }
  }, [syncProgress]);

  /* Countdown, then go. */
  useEffect(() => {
    if (countdownLeft === null) return;
    if (countdownLeft === 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- the countdown reaching zero starts the scroll
      setCountdownLeft(null);
      setPlaying(true);
      setAnnouncement("Scrolling");
      return;
    }
    setAnnouncement(String(countdownLeft));
    const timer = window.setTimeout(
      () => setCountdownLeft(countdownLeft - 1),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [countdownLeft]);

  const resetToTop = useCallback(() => {
    posRef.current = 0;
    progressRef.current = 0;
    const viewport = viewportRef.current;
    if (viewport) {
      viewport.scrollTop = 0;
      assignedRef.current = viewport.scrollTop;
    }
    setProgress(0);
    setFinished(false);
  }, []);

  const pause = useCallback(() => {
    setCountdownLeft(null);
    setPlaying(false);
    setAnnouncement("Paused");
  }, []);

  /** Starts from the top with a countdown, or resumes where it stopped. */
  const start = useCallback(() => {
    if (!script.trim()) return;
    const fromTop = mode === "edit" || finished || posRef.current < 2;
    if (mode === "edit") setMode("prompt");
    if (fromTop) resetToTop();
    const seconds = settingsRef.current.countdown;
    if (fromTop && seconds > 0) {
      setCountdownLeft(seconds);
    } else {
      setPlaying(true);
      setAnnouncement("Scrolling");
    }
  }, [script, mode, finished, resetToTop]);

  const toggle = useCallback(() => {
    if (playing || countdownLeft !== null) pause();
    else start();
  }, [playing, countdownLeft, pause, start]);

  const restart = useCallback(() => {
    pause();
    resetToTop();
    setAnnouncement("Back at the top");
  }, [pause, resetToTop]);

  const editScript = useCallback(() => {
    pause();
    setMode("edit");
  }, [pause]);

  /* Fullscreen: the real API where it exists, a fixed full-window layout on
     browsers (iPhone Safari) that cannot fullscreen an element. */
  const toggleFullscreen = useCallback(async () => {
    const shell = shellRef.current;
    if (!shell) return;
    if (document.fullscreenElement) {
      await document.exitFullscreen();
      return;
    }
    if (fullscreen) {
      setFullscreen(false);
      return;
    }
    if (document.fullscreenEnabled && shell.requestFullscreen) {
      try {
        await shell.requestFullscreen();
        nativeFullscreen.current = true;
        setFullscreen(true);
        return;
      } catch {
        /* Fall through to the in-page version. */
      }
    }
    nativeFullscreen.current = false;
    setFullscreen(true);
  }, [fullscreen]);

  useEffect(() => {
    const onChange = () => {
      if (!document.fullscreenElement && nativeFullscreen.current) {
        nativeFullscreen.current = false;
        setFullscreen(false);
      }
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  useEffect(() => {
    if (!fullscreen || nativeFullscreen.current) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFullscreen(false);
    };
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [fullscreen]);

  /* Hide the controls while reading in fullscreen. Moving, touching or
     focusing brings them back. */
  const wake = useCallback(() => {
    setIdle(false);
    window.clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => setIdle(true), 3000);
  }, []);
  useEffect(() => {
    if (!fullscreen || !playing) {
      window.clearTimeout(idleTimer.current);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- controls always show when not reading fullscreen
      setIdle(false);
      return;
    }
    wake();
    return () => window.clearTimeout(idleTimer.current);
  }, [fullscreen, playing, wake]);

  /* Keyboard shortcuts. Typing in the script box and using sliders and
     menus keep their own keys. */
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (isTypingTarget(event.target)) return;
      const target = event.target as HTMLElement | null;
      const onSlider =
        target instanceof HTMLInputElement && target.type === "range";
      if (event.code === "Space") {
        event.preventDefault();
        if (!event.repeat) toggle();
        return;
      }
      if (event.key === "ArrowUp" || event.key === "ArrowDown") {
        if (onSlider) return;
        event.preventDefault();
        const delta = event.key === "ArrowUp" ? SPEED_STEP : -SPEED_STEP;
        setSettings((s) => ({
          ...s,
          speed: clamp(s.speed + delta, SPEED_MIN, SPEED_MAX),
        }));
        return;
      }
      const key = event.key.toLowerCase();
      if (key === "+" || key === "=") {
        setSettings((s) => ({
          ...s,
          fontSize: clamp(s.fontSize + FONT_STEP, FONT_MIN, FONT_MAX),
        }));
      } else if (key === "-" || key === "_") {
        setSettings((s) => ({
          ...s,
          fontSize: clamp(s.fontSize - FONT_STEP, FONT_MIN, FONT_MAX),
        }));
      } else if (key === "m") {
        setSettings((s) => ({ ...s, mirror: !s.mirror }));
      } else if (key === "f") {
        void toggleFullscreen();
      } else if (key === "r" && mode === "prompt") {
        restart();
      }
    };
    /* A space key-up would otherwise click whichever button has focus. */
    const onKeyUp = (event: KeyboardEvent) => {
      if (
        event.code === "Space" &&
        !isTypingTarget(event.target) &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey
      ) {
        event.preventDefault();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("keyup", onKeyUp);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("keyup", onKeyUp);
    };
  }, [toggle, toggleFullscreen, restart, mode]);

  /* Camera preview. */
  const videoRefCallback = useCallback(
    (node: HTMLVideoElement | null) => {
      videoRef.current = node;
      if (node) node.srcObject = camera.stream;
    },
    [camera.stream],
  );

  const toggleCamera = useCallback(() => {
    if (camera.stream) camera.stopCamera();
    else void camera.startCamera();
  }, [camera]);

  /* Recording: countdown first, so the visitor is ready, then record and
     scroll together. */
  const toggleRecording = useCallback(async () => {
    if (camera.recording) {
      camera.stopRecording();
      setAnnouncement("Recording stopped");
      return;
    }
    if (!script.trim()) return;
    const ok = await camera.startRecording();
    if (!ok) return;
    setAnnouncement("Recording");
    resetToTop();
    start();
  }, [camera, script, start, resetToTop]);

  const speedPercent =
    ((settings.speed - SPEED_MIN) / (SPEED_MAX - SPEED_MIN)) * 100;
  const remaining = secondsRemaining(
    Math.round(words * (1 - progress)),
    settings.speed,
  );
  const total = secondsRemaining(words, settings.speed);
  const busy = playing || countdownLeft !== null;
  const lead = Math.round(viewHeight * GUIDE_AT);
  const tail = Math.round(viewHeight * (1 - GUIDE_AT));
  const showCamera = camera.stream !== null;
  const playLabel = busy
    ? countdownLeft !== null
      ? "Cancel"
      : "Pause"
    : finished
      ? "Start again"
      : mode === "edit" || progress < 0.002
        ? "Start"
        : "Resume";

  return (
    <div
      ref={shellRef}
      className={`${styles.shell} ${fullscreen ? styles.full : ""} ${idle ? styles.idle : ""}`}
      data-theme={settings.theme}
      data-mode={mode}
      data-camera={showCamera ? "on" : "off"}
      onPointerMove={fullscreen && playing ? wake : undefined}
      onPointerDown={fullscreen && playing ? wake : undefined}
      onFocusCapture={fullscreen && playing ? wake : undefined}
    >
      <div
        className={styles.toolbar}
        role="toolbar"
        aria-label="Teleprompter controls"
      >
        <button
          type="button"
          className={styles.primary}
          onClick={toggle}
          disabled={!script.trim() && !busy}
          data-testid="tp-play"
        >
          {busy ? <Pause aria-hidden /> : <Play aria-hidden />}
          {playLabel}
          <kbd className={styles.kbd} aria-hidden>
            Space
          </kbd>
        </button>
        {mode === "prompt" ? (
          <>
            <button type="button" className={styles.btn} onClick={restart}>
              <RotateCcw aria-hidden />{" "}
              <span className={styles.label}>Top</span>
            </button>
            <button type="button" className={styles.btn} onClick={editScript}>
              <Pencil aria-hidden />{" "}
              <span className={styles.label}>Edit script</span>
            </button>
          </>
        ) : null}
        <span className={styles.spacer} />
        <button
          type="button"
          className={styles.btn}
          aria-pressed={showCamera}
          onClick={toggleCamera}
          disabled={!camera.canUseCamera || camera.status === "starting"}
        >
          {showCamera ? <CameraOff aria-hidden /> : <Camera aria-hidden />}
          <span className={styles.label}>
            {showCamera ? "Camera off" : "Camera"}
          </span>
        </button>
        <button
          type="button"
          className={`${styles.btn} ${camera.recording ? styles.recording : ""}`}
          onClick={toggleRecording}
          disabled={!camera.canRecord || (!script.trim() && !camera.recording)}
          aria-pressed={camera.recording}
          data-testid="tp-record"
        >
          {camera.recording ? <Square aria-hidden /> : <Circle aria-hidden />}
          <span className={styles.label}>
            {camera.recording ? "Stop recording" : "Record"}
          </span>
        </button>
        <button
          type="button"
          className={styles.btn}
          onClick={() => void toggleFullscreen()}
          aria-pressed={fullscreen}
        >
          {fullscreen ? <Minimize2 aria-hidden /> : <Maximize2 aria-hidden />}
          <span className={styles.label}>
            {fullscreen ? "Exit full screen" : "Full screen"}
          </span>
        </button>
      </div>

      <div className={styles.display}>
        {showCamera ? (
          <video
            ref={videoRefCallback}
            className={styles.video}
            autoPlay
            muted
            playsInline
            aria-label="Your camera preview"
          />
        ) : null}

        {mode === "edit" ? (
          <div className={styles.editor}>
            <label htmlFor="tp-script" className={styles.srOnly}>
              Your script
            </label>
            <textarea
              id="tp-script"
              className={styles.textarea}
              value={script}
              onChange={(event) => {
                setScript(event.target.value);
                setFinished(false);
              }}
              placeholder="Paste or type your script here. It stays in this browser."
              spellCheck
              data-testid="tp-script"
            />
            <div className={styles.editorMeta}>
              <span>
                {words.toLocaleString()} {words === 1 ? "word" : "words"}
                {words > 0
                  ? ` · about ${formatDuration(total)} at ${settings.speed} wpm`
                  : ""}
              </span>
              <span className={styles.editorActions}>
                <button
                  type="button"
                  className={styles.linkBtn}
                  onClick={() => setScript(SAMPLE_SCRIPT)}
                >
                  Load sample
                </button>
                <button
                  type="button"
                  className={styles.linkBtn}
                  onClick={() => setScript("")}
                  disabled={!script}
                >
                  <Trash2 aria-hidden /> Clear
                </button>
              </span>
            </div>
          </div>
        ) : (
          <div
            ref={viewportRefCallback}
            className={styles.viewport}
            onScroll={onViewportScroll}
            tabIndex={0}
            role="region"
            aria-label="Teleprompter script. Scroll to move through it."
            data-testid="tp-viewport"
          >
            <div style={{ height: lead }} aria-hidden />
            <div
              className={styles.column}
              style={{ width: `${WIDTH_PERCENT[settings.width]}%` }}
            >
              <div
                ref={textRef}
                className={styles.text}
                style={{
                  fontSize: settings.fontSize,
                  transform: settings.mirror ? "scaleX(-1)" : undefined,
                }}
                data-testid="tp-text"
              >
                {script.split(/\n{2,}/).map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </div>
            <div style={{ height: tail }} aria-hidden />
          </div>
        )}

        {mode === "prompt" && settings.guide ? (
          <div
            className={styles.guide}
            style={{ top: `${GUIDE_AT * 100}%` }}
            aria-hidden
          />
        ) : null}

        {countdownLeft !== null ? (
          <div
            className={styles.countdown}
            aria-hidden
            data-testid="tp-countdown"
          >
            {countdownLeft}
          </div>
        ) : null}

        {camera.recording ? (
          <div className={styles.recBadge}>
            <span aria-hidden /> REC
          </div>
        ) : null}

        {mode === "prompt" ? (
          <div
            className={styles.progress}
            role="progressbar"
            aria-label="Script progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
          >
            <span style={{ width: `${progress * 100}%` }} />
          </div>
        ) : null}
      </div>

      {mode === "prompt" ? (
        <div className={styles.meta} data-testid="tp-meta">
          <span>{formatDuration(remaining)} left</span>
          <span>
            {words.toLocaleString()} words · {settings.speed} wpm
          </span>
        </div>
      ) : null}

      {camera.error ? (
        <p className={styles.error} role="alert">
          {camera.error}
        </p>
      ) : null}
      {!camera.canRecord && camera.canUseCamera ? (
        <p className={styles.note}>
          This browser can show your camera but cannot record video. Use Chrome,
          Edge or Safari to record.
        </p>
      ) : null}

      <div className={styles.settings}>
        <div className={styles.field}>
          <label htmlFor="tp-speed">Speed</label>
          <div className={styles.stepper}>
            <button
              type="button"
              className={styles.icon}
              aria-label="Slower"
              onClick={() =>
                update({
                  speed: clamp(
                    settings.speed - SPEED_STEP,
                    SPEED_MIN,
                    SPEED_MAX,
                  ),
                })
              }
            >
              <Minus aria-hidden />
            </button>
            <input
              id="tp-speed"
              type="range"
              min={SPEED_MIN}
              max={SPEED_MAX}
              step={SPEED_STEP}
              value={settings.speed}
              onChange={(event) =>
                update({ speed: Number(event.target.value) })
              }
              aria-valuetext={`${settings.speed} words per minute`}
              style={{ "--fill": `${speedPercent}%` } as React.CSSProperties}
              data-testid="tp-speed"
            />
            <button
              type="button"
              className={styles.icon}
              aria-label="Faster"
              onClick={() =>
                update({
                  speed: clamp(
                    settings.speed + SPEED_STEP,
                    SPEED_MIN,
                    SPEED_MAX,
                  ),
                })
              }
            >
              <Plus aria-hidden />
            </button>
          </div>
          <output htmlFor="tp-speed" className={styles.value}>
            {settings.speed} wpm
          </output>
        </div>

        <div className={styles.field}>
          <label htmlFor="tp-size">Text size</label>
          <div className={styles.stepper}>
            <button
              type="button"
              className={styles.icon}
              aria-label="Smaller text"
              onClick={() =>
                update({
                  fontSize: clamp(
                    settings.fontSize - FONT_STEP,
                    FONT_MIN,
                    FONT_MAX,
                  ),
                })
              }
            >
              <Minus aria-hidden />
            </button>
            <input
              id="tp-size"
              type="range"
              min={FONT_MIN}
              max={FONT_MAX}
              step={FONT_STEP}
              value={settings.fontSize}
              onChange={(event) =>
                update({ fontSize: Number(event.target.value) })
              }
              aria-valuetext={`${settings.fontSize} pixels`}
              style={
                {
                  "--fill": `${((settings.fontSize - FONT_MIN) / (FONT_MAX - FONT_MIN)) * 100}%`,
                } as React.CSSProperties
              }
              data-testid="tp-size"
            />
            <button
              type="button"
              className={styles.icon}
              aria-label="Larger text"
              onClick={() =>
                update({
                  fontSize: clamp(
                    settings.fontSize + FONT_STEP,
                    FONT_MIN,
                    FONT_MAX,
                  ),
                })
              }
            >
              <Plus aria-hidden />
            </button>
          </div>
          <output htmlFor="tp-size" className={styles.value}>
            {settings.fontSize} px
          </output>
        </div>

        <div className={styles.row}>
          <div className={styles.select}>
            <label htmlFor="tp-width">Text width</label>
            <select
              id="tp-width"
              value={settings.width}
              onChange={(event) =>
                update({ width: event.target.value as PrompterWidth })
              }
            >
              <option value="narrow">Narrow</option>
              <option value="medium">Medium</option>
              <option value="wide">Wide</option>
            </select>
          </div>
          <div className={styles.select}>
            <label htmlFor="tp-theme">Colors</label>
            <select
              id="tp-theme"
              value={settings.theme}
              onChange={(event) =>
                update({ theme: event.target.value as PrompterTheme })
              }
            >
              <option value="night">White on black</option>
              <option value="paper">Black on white</option>
              <option value="amber">Yellow on black</option>
              <option value="green">Green on black</option>
            </select>
          </div>
          <div className={styles.select}>
            <label htmlFor="tp-countdown">Countdown</label>
            <select
              id="tp-countdown"
              value={settings.countdown}
              onChange={(event) =>
                update({
                  countdown: Number(
                    event.target.value,
                  ) as PrompterSettings["countdown"],
                })
              }
            >
              {COUNTDOWNS.map((seconds) => (
                <option key={seconds} value={seconds}>
                  {seconds === 0 ? "None" : `${seconds} seconds`}
                </option>
              ))}
            </select>
          </div>
          <label className={styles.check}>
            <input
              type="checkbox"
              checked={settings.mirror}
              onChange={(event) => update({ mirror: event.target.checked })}
              data-testid="tp-mirror"
            />
            <FlipHorizontal2 aria-hidden /> Mirror text
          </label>
          <label className={styles.check}>
            <input
              type="checkbox"
              checked={settings.guide}
              onChange={(event) => update({ guide: event.target.checked })}
            />
            Reading line
          </label>
        </div>
      </div>

      {camera.clip ? (
        <div className={styles.clip} data-testid="tp-clip">
          <video
            src={camera.clip.url}
            controls
            playsInline
            aria-label="Your recording"
          />
          <div>
            <p>
              <strong>Your recording</strong> ({megabytes(camera.clip.bytes)}).
              It exists only in this tab until you download it.
            </p>
            <div className={styles.clipActions}>
              <a
                className={styles.primary}
                href={camera.clip.url}
                download={`teleprompter-recording.${camera.clip.ext}`}
              >
                <Download aria-hidden /> Download .{camera.clip.ext}
              </a>
              <button
                type="button"
                className={styles.btn}
                onClick={camera.discardClip}
              >
                <Trash2 aria-hidden /> Discard
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <p className={styles.srOnly} role="status" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}
