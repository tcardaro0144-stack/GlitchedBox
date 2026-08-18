import type { AudioBands } from "./audio";
import { SILENT_BANDS } from "./audio";
import type { EffectParams } from "./effects";
import { defaultParams } from "./effects";
import {
  compileProgram,
  createFullscreenTriangle,
  createGL,
  createTexture,
  uploadImage,
} from "./gl";
import { FRAGMENT_SRC, VERTEX_SRC } from "./shaders";

export interface Pointer {
  x: number;
  y: number;
}

const UNIFORM_NAMES = [
  "uTexture",
  "uResolution",
  "uTime",
  "uCrtWarp",
  "uBitCrush",
  "uNeonBleed",
  "uScanlineVomit",
  "uChaos",
  "uBass",
  "uMid",
  "uHigh",
  "uEnergy",
  "uPointer",
] as const;

type UniformMap = Record<(typeof UNIFORM_NAMES)[number], WebGLUniformLocation | null>;

export class Renderer {
  readonly canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private program: WebGLProgram;
  private vao: WebGLVertexArrayObject;
  private texture: WebGLTexture;
  private uniforms: UniformMap;
  private params: EffectParams = defaultParams();
  private audio: AudioBands = SILENT_BANDS;
  private pointer: Pointer = { x: 0.5, y: 0.5 };
  private startMs = performance.now();
  private pausedAt: number | null = null;
  private raf = 0;
  private running = false;
  onFrame: ((time: number) => void) | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.gl = createGL(canvas);
    this.program = compileProgram(this.gl, VERTEX_SRC, FRAGMENT_SRC);
    this.vao = createFullscreenTriangle(this.gl, this.program);
    this.texture = createTexture(this.gl);
    this.gl.useProgram(this.program);
    this.uniforms = Object.fromEntries(
      UNIFORM_NAMES.map((name) => [name, this.gl.getUniformLocation(this.program, name)]),
    ) as UniformMap;
    this.gl.uniform1i(this.uniforms.uTexture, 0);
  }

  setParams(params: EffectParams): void {
    this.params = params;
  }

  setAudio(audio: AudioBands): void {
    this.audio = audio;
  }

  setPointer(pointer: Pointer): void {
    this.pointer = pointer;
  }

  setSource(source: TexImageSource): void {
    uploadImage(this.gl, this.texture, source);
  }

  get time(): number {
    if (this.pausedAt !== null) return this.pausedAt;
    return (performance.now() - this.startMs) / 1000;
  }

  togglePause(): boolean {
    if (this.pausedAt === null) {
      this.pausedAt = this.time;
      return true;
    }
    this.startMs = performance.now() - this.pausedAt * 1000;
    this.pausedAt = null;
    return false;
  }

  resize(width: number, height: number): void {
    const w = Math.max(1, Math.floor(width));
    const h = Math.max(1, Math.floor(height));
    if (this.canvas.width === w && this.canvas.height === h) return;
    this.canvas.width = w;
    this.canvas.height = h;
    this.gl.viewport(0, 0, w, h);
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    const tick = () => {
      this.draw();
      this.onFrame?.(this.time);
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  stop(): void {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  draw(): void {
    const gl = this.gl;
    const { width, height } = this.canvas;
    gl.viewport(0, 0, width, height);
    gl.useProgram(this.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.bindVertexArray(this.vao);

    gl.uniform2f(this.uniforms.uResolution, width, height);
    gl.uniform1f(this.uniforms.uTime, this.time);
    gl.uniform1f(this.uniforms.uCrtWarp, this.params.crtWarp);
    gl.uniform1f(this.uniforms.uBitCrush, this.params.bitCrush);
    gl.uniform1f(this.uniforms.uNeonBleed, this.params.neonBleed);
    gl.uniform1f(this.uniforms.uScanlineVomit, this.params.scanlineVomit);
    gl.uniform1f(this.uniforms.uChaos, this.params.chaos);
    gl.uniform1f(this.uniforms.uBass, this.audio.bass);
    gl.uniform1f(this.uniforms.uMid, this.audio.mid);
    gl.uniform1f(this.uniforms.uHigh, this.audio.high);
    gl.uniform1f(this.uniforms.uEnergy, this.audio.energy);
    gl.uniform2f(this.uniforms.uPointer, this.pointer.x, this.pointer.y);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  readPixels(): ImageData {
    this.draw();
    const { width, height } = this.canvas;
    const gl = this.gl;
    const src = new Uint8Array(width * height * 4);
    gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, src);
    const flipped = new Uint8ClampedArray(width * height * 4);
    const row = width * 4;
    for (let y = 0; y < height; y += 1) {
      const srcStart = (height - 1 - y) * row;
      flipped.set(src.subarray(srcStart, srcStart + row), y * row);
    }
    return new ImageData(flipped, width, height);
  }
}
