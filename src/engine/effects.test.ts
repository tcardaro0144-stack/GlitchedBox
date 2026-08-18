import { describe, expect, it } from "vitest";
import {
  clampParams,
  defaultParams,
  EFFECT_DEFS,
  randomizeParams,
} from "../engine/effects";

describe("effect params", () => {
  it("includes the named hardware knobs", () => {
    const ids = EFFECT_DEFS.map((def) => def.id);
    expect(ids).toEqual([
      "crtWarp",
      "bitCrush",
      "neonBleed",
      "scanlineVomit",
      "chaos",
      "asciiBurn",
    ]);
  });

  it("clamps unknown and out-of-range values", () => {
    const next = clampParams({ crtWarp: 4, bitCrush: -1, nope: 12 });
    expect(next.crtWarp).toBe(1);
    expect(next.bitCrush).toBe(0);
    expect(next.neonBleed).toBe(defaultParams().neonBleed);
  });

  it("randomizes within 0..1", () => {
    const next = randomizeParams(42);
    for (const def of EFFECT_DEFS) {
      expect(next[def.id]).toBeGreaterThanOrEqual(0);
      expect(next[def.id]).toBeLessThanOrEqual(1);
    }
  });
});
