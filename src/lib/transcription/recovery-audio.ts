import {
  BufferSource,
  BufferTarget,
  EncodedAudioPacketSource,
  EncodedPacketSink,
  Input,
  MP4,
  Mp4OutputFormat,
  Output,
  UrlSource,
} from "mediabunny";

/** Per-request readers for already probed, server-signed main uploads. Only
 * opened for gaps in the primary answer. Range reads share a small cache. */
export class RecoveryAudio {
  private inputs = new Map<string | ArrayBuffer, Input>();

  private readonly abort = () => this.dispose();

  constructor(private readonly signal: AbortSignal) {
    signal.addEventListener("abort", this.abort, { once: true });
  }

  dispose() {
    this.signal.removeEventListener("abort", this.abort);
    for (const input of this.inputs.values()) input.dispose();
    this.inputs.clear();
  }

  async excerpt(source: string | ArrayBuffer, start: number, duration: number) {
    this.signal.throwIfAborted();
    let input = this.inputs.get(source);
    if (!input) {
      input = new Input({
        formats: [MP4],
        source:
          typeof source === "string"
            ? new UrlSource(source, {
                maxCacheSize: 2 * 1024 * 1024,
                parallelism: 1,
                getRetryDelay: () => null,
                requestInit: { redirect: "error" },
              })
            : new BufferSource(source),
      });
      this.inputs.set(source, input);
    }

    const track = await input.getPrimaryAudioTrack();
    if (!track || (await track.getCodec()) !== "aac")
      throw new Error("invalid_recovery_audio");
    const decoderConfig = await track.getDecoderConfig();
    if (!decoderConfig) throw new Error("invalid_recovery_audio");

    // Copy AAC packets verbatim. A cut can fall inside a packet, so retain
    // that packet and restore its actual origin when placing recovered words.
    const sink = new EncodedPacketSink(track);
    const first =
      (await sink.getPacket(start)) ?? (await sink.getFirstPacket());
    if (!first || Math.abs(first.timestamp - start) > 0.15)
      throw new Error("audio_truncated");
    const target = new BufferTarget();
    const output = new Output({ format: new Mp4OutputFormat(), target });
    const audio = new EncodedAudioPacketSource("aac");
    output.addAudioTrack(audio);
    await output.start();
    let size = 0,
      count = 0,
      end = first.timestamp;
    for await (const packet of sink.packets(first)) {
      this.signal.throwIfAborted();
      if (packet.timestamp >= start + duration) break;
      size += packet.byteLength;
      end = packet.timestamp + packet.duration;
      if (
        ++count > 2048 ||
        size > 1_000_000 ||
        !Number.isFinite(end) ||
        end > start + duration + 0.15 ||
        packet.duration <= 0
      )
        throw new Error("invalid_recovery_audio");
      await audio.add(
        packet.clone({ timestamp: packet.timestamp - first.timestamp }),
        count === 1 ? { decoderConfig } : undefined,
      );
    }
    if (!count || end < start + duration - 0.15)
      throw new Error("audio_truncated");
    await output.finalize();
    if (!target.buffer) throw new Error("invalid_recovery_audio");
    return { bytes: target.buffer, shift: first.timestamp - start };
  }
}
