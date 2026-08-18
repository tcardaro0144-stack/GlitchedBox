export const ASCII_RAMP = " .:-=+*#%@";

export interface PixelGrid {
  width: number;
  height: number;
  data: ArrayLike<number>;
}

export function luminance(r: number, g: number, b: number): number {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function pixelToChar(r: number, g: number, b: number, ramp = ASCII_RAMP): string {
  if (ramp.length === 0) return " ";
  const t = luminance(r, g, b) / 255;
  const i = Math.min(ramp.length - 1, Math.max(0, Math.floor(t * ramp.length)));
  return ramp[i]!;
}

export function imageDataToAscii(
  data: PixelGrid,
  cols: number,
  rows: number,
  ramp = ASCII_RAMP,
): string {
  const safeCols = Math.max(1, Math.floor(cols));
  const safeRows = Math.max(1, Math.floor(rows));
  const cellW = data.width / safeCols;
  const cellH = data.height / safeRows;
  const lines: string[] = [];

  for (let y = 0; y < safeRows; y += 1) {
    let line = "";
    for (let x = 0; x < safeCols; x += 1) {
      const px = Math.min(data.width - 1, Math.floor((x + 0.5) * cellW));
      const py = Math.min(data.height - 1, Math.floor((y + 0.5) * cellH));
      const i = (py * data.width + px) * 4;
      line += pixelToChar(data.data[i]!, data.data[i + 1]!, data.data[i + 2]!, ramp);
    }
    lines.push(line);
  }

  return lines.join("\n");
}
