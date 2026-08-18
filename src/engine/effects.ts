import { clamp } from "../lib/clamp";
import { mulberry32, randomInRange } from "../lib/rand";

export const EFFECT_DEFS = [
  {
    id: "crtWarp",
    label: "CRT Warp",
    hint: "Barrel the tube. Bend the glass.",
    min: 0,
    max: 1,
    step: 0.01,
    defaultValue: 0.38,
  },
  {
    id: "bitCrush",
    label: "Bit-Crush",
    hint: "Quantize color and smash pixels.",
    min: 0,
    max: 1,
    step: 0.01,
    defaultValue: 0.22,
  },
  {
    id: "neonBleed",
    label: "Neon Bleed",
    hint: "Phosphor bloom and RGB split.",
    min: 0,
    max: 1,
    step: 0.01,
    defaultValue: 0.52,
  },
  {
    id: "scanlineVomit",
    label: "Scanline Vomit",
    hint: "Interlace, roll bars, and snow.",
    min: 0,
    max: 1,
    step: 0.01,
    defaultValue: 0.44,
  },
  {
    id: "chaos",
    label: "Circuit Chaos",
    hint: "Hold-sync tears and datamosh slices.",
    min: 0,
    max: 1,
    step: 0.01,
    defaultValue: 0.3,
  },
  {
    id: "asciiBurn",
    label: "ASCII Burn",
    hint: "Demoscene character overlay.",
    min: 0,
    max: 1,
    step: 0.01,
    defaultValue: 0,
  },
] as const;

export type EffectId = (typeof EFFECT_DEFS)[number]["id"];
export type EffectDef = (typeof EFFECT_DEFS)[number];
export type EffectParams = Record<EffectId, number>;

export function defaultParams(): EffectParams {
  return Object.fromEntries(
    EFFECT_DEFS.map((def) => [def.id, def.defaultValue]),
  ) as EffectParams;
}

export function clampParams(input: Partial<Record<string, number>>): EffectParams {
  const next = defaultParams();
  for (const def of EFFECT_DEFS) {
    const value = input[def.id];
    if (typeof value === "number") {
      next[def.id] = clamp(value, def.min, def.max);
    }
  }
  return next;
}

export function randomizeParams(seed = Date.now()): EffectParams {
  const rng = mulberry32(seed >>> 0);
  const next = defaultParams();
  for (const def of EFFECT_DEFS) {
    const bias = def.id === "asciiBurn" ? 0.25 : 0.85;
    next[def.id] = rng() < bias ? randomInRange(rng, 0.15, 0.95) : 0;
  }
  return clampParams(next);
}

export function mixParams(a: EffectParams, b: EffectParams, t: number): EffectParams {
  const next = defaultParams();
  for (const def of EFFECT_DEFS) {
    next[def.id] = a[def.id] + (b[def.id] - a[def.id]) * t;
  }
  return clampParams(next);
}
