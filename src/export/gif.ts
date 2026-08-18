import { GIFEncoder, applyPalette, quantize } from "gifenc";
import { scaleImageData } from "./download";

export interface GifOptions {
  frameCount?: number;
  delayMs?: number;
  maxWidth?: number;
}

export async function encodeGif(
  frames: ImageData[],
  options: GifOptions = {},
): Promise<Blob> {
  const delay = Math.max(20, options.delayMs ?? 80);
  const maxWidth = options.maxWidth ?? 480;
  if (frames.length === 0) throw new Error("No frames to encode.");

  const gif = GIFEncoder();
  for (const frame of frames) {
    const scaled = scaleImageData(frame, maxWidth);
    const palette = quantize(scaled.data, 256);
    const index = applyPalette(scaled.data, palette);
    gif.writeFrame(index, scaled.width, scaled.height, { palette, delay });
  }
  gif.finish();
  const bytes = gif.bytes();
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return new Blob([copy], { type: "image/gif" });
}
