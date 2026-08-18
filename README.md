# GlitchBox

Offline retro procedural **synth-canvas**. Drop in an image, a blob of text, or an audio file and circuit-bend it in real time: CRT warp, bit-crush, neon bleed, scanline vomit, and ASCII burn.

No accounts. No cloud. No suite. Just a local toy.

## Run locally

```bash
npm install
npm run dev
```

Then open the URL Vite prints (default `http://localhost:5173`).

```bash
npm test
npm run build
```

## How to play

1. The tube boots on an internal test card so you can mash knobs immediately.
2. Drop a PNG/JPG/WebP, a `.txt`/`.md`, or an audio file onto the window.
3. Twist **CRT Warp**, **Bit-Crush**, **Neon Bleed**, **Scanline Vomit**, **Circuit Chaos**, and **ASCII Burn**.
4. Dump a raw PNG frame, a 1920×1080 wallpaper, or a short GIF loop. Files download to your machine.

### Keys

| Key | Action |
| --- | --- |
| `space` | Chaos burst (randomize knobs) |
| `r` | Reset sliders |
| `p` | Pause / unpause time |
| `s` | Save PNG frame |
| `g` | Export GIF |

STATIK, the mascot CRT, will keep yelling. That is expected.

## Architecture

```
src/
  engine/     WebGL2 pipeline, effect uniforms, source raster, audio bus
  export/     PNG + GIF dump
  ui/         CRT chrome, sliders, drop bus, mascot
  app.ts      Wires the toy together
```

The picture is a single-pass fragment shader on a fullscreen triangle. Every slider is a uniform. Audio is an AnalyserNode feeding bass/mid/high/energy into the same pass. ASCII is a cheap luminance overlay sampled off the tube.

This is the foundation: layout, input bus, effect framework, and local export. Native desktop wrapping (Tauri) can sit on top later without changing the synth.
