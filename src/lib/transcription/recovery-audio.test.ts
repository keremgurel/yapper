import { expect, it } from "vitest";
import {
  BufferTarget,
  EncodedAudioPacketSource,
  EncodedPacket,
  Mp4OutputFormat,
  Output,
} from "mediabunny";
import { RecoveryAudio } from "./recovery-audio";
import { readOwnedAudioDuration } from "./media-duration";

// A synthetic mono AAC stream. Each AAC-LC packet spans 1024 samples.
async function recording() {
  const target = new BufferTarget();
  const output = new Output({ format: new Mp4OutputFormat(), target });
  const audio = new EncodedAudioPacketSource("aac");
  output.addAudioTrack(audio);
  await output.start();
  const decoderConfig = {
    codec: "mp4a.40.2",
    numberOfChannels: 1,
    sampleRate: 48000,
    description: new Uint8Array([0x11, 0x88]),
  };
  const step = 1024 / 48000;
  for (let i = 0; i < 1100; ++i) {
    const packet = new EncodedPacket(
      new Uint8Array([1, 24, 32, 7]),
      "key",
      i * step,
      step,
    );
    await audio.add(packet, i === 0 ? { decoderConfig } : undefined);
  }
  await output.finalize();
  return target.buffer!;
}

it("remuxes overlapping excerpts with their true AAC packet offsets and rejects truncated tails", async () => {
  const main = await recording();
  const controller = new AbortController();
  const reader = new RecoveryAudio(controller.signal);
  try {
    const clips = await Promise.all(
      [0, 6, 12].map((at) => reader.excerpt(main, at, 10)),
    );
    for (const clip of clips) {
      expect(clip.shift).toBeLessThanOrEqual(0);
      expect(clip.shift).toBeGreaterThan(-1024 / 48000);
      expect(
        Math.abs((await readOwnedAudioDuration(clip.bytes)) - 10),
      ).toBeLessThan(0.05);
    }
    await expect(reader.excerpt(main, 20, 10)).rejects.toThrow(
      "audio_truncated",
    );
    controller.abort();
    await expect(reader.excerpt(main, 0, 10)).rejects.toThrow();
  } finally {
    reader.dispose();
  }
});
