const SMPTE = [
  "#c0c0c0",
  "#c0c000",
  "#00c0c0",
  "#00c000",
  "#c000c0",
  "#c00000",
  "#0000c0",
];

export function createCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

export function paintTestCard(canvas: HTMLCanvasElement, title = "GLITCHBOX"): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const { width: w, height: h } = canvas;
  ctx.fillStyle = "#050508";
  ctx.fillRect(0, 0, w, h);

  const barH = Math.floor(h * 0.58);
  const barW = w / SMPTE.length;
  SMPTE.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(i * barW), 0, Math.ceil(barW) + 1, barH);
  });

  const midY = barH;
  const midH = Math.floor(h * 0.14);
  const casts = ["#00fff0", "#ff2bd6", "#b8ff00", "#ffb000", "#ffffff", "#111118"];
  const castW = w / casts.length;
  casts.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(i * castW), midY, Math.ceil(castW) + 1, midH);
  });

  ctx.fillStyle = "#0a0a12";
  ctx.fillRect(0, midY + midH, w, h - midY - midH);

  ctx.strokeStyle = "rgba(0, 255, 240, 0.35)";
  ctx.lineWidth = 2;
  for (let x = 0; x < w; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 4;
  ctx.arc(w * 0.5, h * 0.38, Math.min(w, h) * 0.16, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "#050508";
  ctx.fillRect(w * 0.18, h * 0.78, w * 0.64, h * 0.14);
  ctx.strokeStyle = "#ff2bd6";
  ctx.strokeRect(w * 0.18, h * 0.78, w * 0.64, h * 0.14);

  ctx.fillStyle = "#00fff0";
  ctx.font = `700 ${Math.floor(h * 0.07)}px monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(title, w * 0.5, h * 0.84);

  ctx.fillStyle = "#b8ff00";
  ctx.font = `${Math.floor(h * 0.028)}px monospace`;
  ctx.fillText("TEST CARD 01  //  OFFLINE  //  NO SIGNAL IS A VIBE", w * 0.5, h * 0.9);
}

export function drawContained(
  dest: HTMLCanvasElement,
  source: CanvasImageSource,
  sourceWidth?: number,
  sourceHeight?: number,
): void {
  const ctx = dest.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = "#050508";
  ctx.fillRect(0, 0, dest.width, dest.height);

  const sw =
    sourceWidth ??
    (source instanceof HTMLVideoElement
      ? source.videoWidth
      : source instanceof HTMLImageElement
        ? source.naturalWidth
        : source instanceof HTMLCanvasElement
          ? source.width
          : source instanceof ImageBitmap
            ? source.width
            : dest.width);
  const sh =
    sourceHeight ??
    (source instanceof HTMLVideoElement
      ? source.videoHeight
      : source instanceof HTMLImageElement
        ? source.naturalHeight
        : source instanceof HTMLCanvasElement
          ? source.height
          : source instanceof ImageBitmap
            ? source.height
            : dest.height);

  if (sw <= 0 || sh <= 0) return;
  const scale = Math.min(dest.width / sw, dest.height / sh);
  const dw = sw * scale;
  const dh = sh * scale;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(source, (dest.width - dw) / 2, (dest.height - dh) / 2, dw, dh);
}

export function rasterizeText(text: string, width = 960, height = 540): HTMLCanvasElement {
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.fillStyle = "#050508";
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "rgba(0, 255, 240, 0.08)";
  for (let y = 0; y < height; y += 18) {
    ctx.fillRect(0, y, width, 1);
  }

  const lines = wrapText(text.replace(/\r/g, ""), 42).slice(0, 16);
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.font = `700 ${Math.floor(height / 18)}px monospace`;

  lines.forEach((line, i) => {
    ctx.fillStyle = i % 3 === 0 ? "#ff2bd6" : i % 3 === 1 ? "#00fff0" : "#b8ff00";
    ctx.fillText(line, 48, 48 + i * Math.floor(height / 16));
  });

  ctx.strokeStyle = "#ffb000";
  ctx.strokeRect(16, 16, width - 32, height - 32);
  return canvas;
}

function wrapText(text: string, width: number): string[] {
  const raw = text.split("\n");
  const out: string[] = [];
  for (const paragraph of raw) {
    if (paragraph.length === 0) {
      out.push("");
      continue;
    }
    let current = "";
    for (const word of paragraph.split(/\s+/)) {
      const next = current ? `${current} ${word}` : word;
      if (next.length > width) {
        if (current) out.push(current);
        current = word;
      } else {
        current = next;
      }
    }
    if (current) out.push(current);
  }
  return out;
}
