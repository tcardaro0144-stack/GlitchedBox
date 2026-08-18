import { AudioBus, paintSpectrum, SILENT_BANDS } from "./engine/audio";
import { imageDataToAscii } from "./engine/ascii";
import {
  clampParams,
  defaultParams,
  EFFECT_DEFS,
  mixParams,
  randomizeParams,
  type EffectId,
  type EffectParams,
} from "./engine/effects";
import { detectSourceKind, kindLabel, type SourceKind } from "./engine/fileTypes";
import { createCanvas, drawContained, paintTestCard, rasterizeText } from "./engine/raster";
import { Renderer } from "./engine/renderer";
import { downloadBlob, imageDataToPng, stamp } from "./export/download";
import { encodeGif } from "./export/gif";
import { clamp } from "./lib/clamp";
import { startMascot } from "./ui/mascot";
import { appMarkup } from "./ui/markup";

const SOURCE_W = 960;
const SOURCE_H = 540;

export function boot(root: HTMLElement): void {
  root.innerHTML = appMarkup();
  startMascot(root);

  const canvas = must(root.querySelector<HTMLCanvasElement>("#glitch-canvas"));
  const bezel = must(root.querySelector<HTMLElement>("#bezel"));
  const asciiLayer = must(root.querySelector<HTMLElement>("#ascii-layer"));
  const fileInput = must(root.querySelector<HTMLInputElement>("#file-input"));
  const dropzone = must(root.querySelector<HTMLElement>("#dropzone"));
  const dropVeil = must(root.querySelector<HTMLElement>("#drop-veil"));
  const exportNote = must(root.querySelector<HTMLElement>("#export-note"));

  const source = createCanvas(SOURCE_W, SOURCE_H);
  paintTestCard(source);

  const renderer = new Renderer(canvas);
  renderer.setSource(source);
  renderer.setParams(defaultParams());

  const audio = new AudioBus();
  let params = defaultParams();
  let sourceKind: SourceKind | "internal" = "internal";
  let visualMode: "still" | "spectrum" = "still";
  let exporting = false;
  let fpsFrames = 0;
  let fpsStamp = performance.now();
  let asciiScratch: CanvasRenderingContext2D | null = null;
  let asciiAt = 0;

  const asciiCanvas = createCanvas(96, 54);
  asciiScratch = asciiCanvas.getContext("2d");

  const fit = () => {
    const rect = bezel.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    renderer.resize(rect.width * dpr, rect.height * dpr);
  };
  fit();
  new ResizeObserver(fit).observe(bezel);

  const setNote = (text: string) => {
    exportNote.textContent = text;
  };

  const syncSliders = () => {
    for (const def of EFFECT_DEFS) {
      const slider = root.querySelector<HTMLInputElement>(`[data-slider="${def.id}"]`);
      const value = root.querySelector(`[data-value="${def.id}"]`);
      const meter = root.querySelector<HTMLElement>(`[data-meter="${def.id}"]`);
      if (slider) slider.value = String(params[def.id]);
      if (value) value.textContent = params[def.id].toFixed(2);
      if (meter) meter.style.setProperty("--fill", `${params[def.id] * 100}%`);
    }
    renderer.setParams(params);
  };

  const setParams = (next: EffectParams) => {
    params = clampParams(next);
    syncSliders();
  };

  const setSourceMeta = (kind: SourceKind | "internal", name: string) => {
    sourceKind = kind;
    must(root.querySelector("#source-label")).textContent = name;
    must(root.querySelector("#kind-label")).textContent =
      kind === "internal" ? "INTERNAL" : kindLabel(kind);
    must(root.querySelector("#signal-label")).textContent =
      kind === "internal" ? "TEST CARD" : kindLabel(kind);
  };

  const pushSource = () => {
    renderer.setSource(source);
  };

  const loadImageFile = async (file: File) => {
    const bitmap = await createImageBitmap(file);
    drawContained(source, bitmap);
    bitmap.close();
    visualMode = "still";
    setSourceMeta("image", file.name);
    pushSource();
    setNote(`Locked onto ${file.name}. Twist the knobs.`);
  };

  const loadText = (text: string, name: string) => {
    const raster = rasterizeText(text);
    drawContained(source, raster);
    visualMode = "still";
    setSourceMeta("text", name);
    pushSource();
    setNote("Teletext ingested. Watch it rot.");
  };

  const loadAudioFile = async (file: File) => {
    await audio.loadFile(file);
    must(root.querySelector("#audio-label")).textContent = file.name;
    if (sourceKind === "internal") {
      visualMode = "spectrum";
      setSourceMeta("audio", file.name);
    }
    setNote("Audio bus live. The picture will twitch with the bass.");
  };

  const ingestFile = async (file: File) => {
    const kind = detectSourceKind(file);
    if (kind === "image") {
      await loadImageFile(file);
      return;
    }
    if (kind === "text") {
      loadText(await file.text(), file.name);
      return;
    }
    if (kind === "audio") {
      await loadAudioFile(file);
      return;
    }
    setNote(`Cannot bend ${file.name}. Try image, text, or audio.`);
  };

  dropzone.addEventListener("click", () => fileInput.click());
  dropzone.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      fileInput.click();
    }
  });
  fileInput.addEventListener("change", () => {
    const file = fileInput.files?.[0];
    if (file) void ingestFile(file);
    fileInput.value = "";
  });

  const onDrag = (event: DragEvent) => {
    event.preventDefault();
    dropVeil.classList.add("show");
  };
  window.addEventListener("dragenter", onDrag);
  window.addEventListener("dragover", onDrag);
  window.addEventListener("dragleave", (event) => {
    if (event.relatedTarget === null) dropVeil.classList.remove("show");
  });
  window.addEventListener("drop", (event) => {
    event.preventDefault();
    dropVeil.classList.remove("show");
    const file = event.dataTransfer?.files[0];
    if (file) void ingestFile(file);
  });

  window.addEventListener("paste", (event) => {
    const files = event.clipboardData?.files;
    if (files && files[0]) {
      void ingestFile(files[0]);
      return;
    }
    const text = event.clipboardData?.getData("text");
    if (text && text.trim()) loadText(text, "PASTED TELETEXT");
  });

  for (const def of EFFECT_DEFS) {
    const slider = must(root.querySelector<HTMLInputElement>(`[data-slider="${def.id}"]`));
    slider.addEventListener("input", () => {
      setParams({ ...params, [def.id]: Number(slider.value) });
    });

    const meter = root.querySelector<HTMLElement>(`[data-meter="${def.id}"]`);
    const applyMeter = (event: PointerEvent) => {
      if (!meter) return;
      const rect = meter.getBoundingClientRect();
      const t = rect.width === 0 ? 0 : (event.clientX - rect.left) / rect.width;
      setParams({ ...params, [def.id]: clamp(t, def.min, def.max) });
    };
    meter?.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      meter.setPointerCapture(event.pointerId);
      applyMeter(event);
    });
    meter?.addEventListener("pointermove", (event) => {
      if (meter.hasPointerCapture(event.pointerId)) applyMeter(event);
    });
  }

  root.querySelectorAll<HTMLButtonElement>("[data-nudge]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.dataset.nudge as EffectId | undefined;
      const dir = Number(button.dataset.dir);
      const effect = EFFECT_DEFS.find((item) => item.id === id);
      if (!id || !effect || Number.isNaN(dir)) return;
      setParams({ ...params, [id]: params[id] + dir * 0.05 });
    });
  });

  must(root.querySelector("#btn-reset")).addEventListener("click", () => {
    setParams(defaultParams());
    setNote("Knobs snapped back to factory weird.");
  });

  must(root.querySelector("#btn-chaos")).addEventListener("click", () => chaosBurst());

  must(root.querySelector("#btn-testcard")).addEventListener("click", () => {
    paintTestCard(source);
    visualMode = "still";
    setSourceMeta("internal", "TEST CARD 01");
    pushSource();
    setNote("Back on the test card. Still unhinged.");
  });

  must(root.querySelector("#btn-audio")).addEventListener("click", () => {
    audio.toggle();
    setNote(audio.playing ? "Audio bus playing." : "Audio bus paused.");
  });

  must(root.querySelector("#btn-frame")).addEventListener("click", () => {
    void exportFrame();
  });
  must(root.querySelector("#btn-wall")).addEventListener("click", () => {
    void exportWallpaper();
  });
  must(root.querySelector("#btn-gif")).addEventListener("click", () => {
    void exportGif();
  });

  canvas.addEventListener("pointermove", (event) => {
    const rect = canvas.getBoundingClientRect();
    renderer.setPointer({
      x: (event.clientX - rect.left) / rect.width,
      y: (event.clientY - rect.top) / rect.height,
    });
  });

  window.addEventListener("keydown", (event) => {
    if (event.target instanceof HTMLInputElement) return;
    if (event.code === "Space") {
      event.preventDefault();
      chaosBurst();
    } else if (event.key === "r" || event.key === "R") {
      setParams(defaultParams());
    } else if (event.key === "p" || event.key === "P") {
      const paused = renderer.togglePause();
      setNote(paused ? "Time froze on the tube." : "Time is melting again.");
    } else if (event.key === "s" || event.key === "S") {
      void exportFrame();
    } else if (event.key === "g" || event.key === "G") {
      void exportGif();
    }
  });

  function chaosBurst(): void {
    const from = { ...params };
    const to = randomizeParams(Date.now());
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 280);
      setParams(mixParams(from, to, t));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    setNote("CHAOS BURST — hold sync is a suggestion.");
  }

  async function withBusy(label: string, work: () => Promise<void>): Promise<void> {
    if (exporting) return;
    exporting = true;
    setNote(label);
    const buttons = root.querySelectorAll<HTMLButtonElement>(".export-grid button");
    buttons.forEach((b) => {
      b.disabled = true;
    });
    try {
      await work();
    } catch (error) {
      setNote(error instanceof Error ? error.message : "Export failed.");
    } finally {
      exporting = false;
      buttons.forEach((b) => {
        b.disabled = false;
      });
    }
  }

  async function exportFrame(): Promise<void> {
    await withBusy("Dumping raw frame…", async () => {
      const blob = await imageDataToPng(renderer.readPixels());
      downloadBlob(blob, stamp("glitchbox-frame", "png"));
      setNote("Raw glitch frame saved.");
    });
  }

  async function exportWallpaper(): Promise<void> {
    await withBusy("Rendering 1080 wallpaper…", async () => {
      const prevW = canvas.width;
      const prevH = canvas.height;
      renderer.resize(1920, 1080);
      const blob = await imageDataToPng(renderer.readPixels());
      renderer.resize(prevW, prevH);
      downloadBlob(blob, stamp("glitchbox-wallpaper", "png"));
      setNote("Wallpaper dumped. Tape it to the desktop.");
    });
  }

  async function exportGif(): Promise<void> {
    await withBusy("Cooking a GIF loop…", async () => {
      const frames: ImageData[] = [];
      for (let i = 0; i < 24; i += 1) {
        frames.push(renderer.readPixels());
        await sleep(70);
      }
      const blob = await encodeGif(frames, { delayMs: 80, maxWidth: 480 });
      downloadBlob(blob, stamp("glitchbox-loop", "gif"));
      setNote("GIF loop saved. Send it into the void.");
    });
  }

  renderer.onFrame = () => {
    const bands = audio.playing ? audio.sample() : SILENT_BANDS;
    renderer.setAudio(bands);
    if (visualMode === "spectrum") {
      paintSpectrum(source, bands);
      pushSource();
    }

    fpsFrames += 1;
    const now = performance.now();
    if (now - fpsStamp >= 500) {
      const fps = Math.round((fpsFrames * 1000) / (now - fpsStamp));
      must(root.querySelector("#fps-label")).textContent = String(fps);
      fpsFrames = 0;
      fpsStamp = now;
    }

    if (params.asciiBurn > 0.02 && asciiScratch && now - asciiAt > 90) {
      asciiAt = now;
      asciiScratch.imageSmoothingEnabled = false;
      asciiScratch.drawImage(canvas, 0, 0, asciiCanvas.width, asciiCanvas.height);
      const data = asciiScratch.getImageData(0, 0, asciiCanvas.width, asciiCanvas.height);
      asciiLayer.textContent = imageDataToAscii(data, 80, 28);
      asciiLayer.style.opacity = String(params.asciiBurn * 0.9);
    } else if (params.asciiBurn <= 0.02) {
      asciiLayer.style.opacity = "0";
    }
  };

  syncSliders();
  renderer.start();
}

function must<T>(value: T | null): T {
  if (!value) throw new Error("GlitchBox UI is missing a node.");
  return value;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}
