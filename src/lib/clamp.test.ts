import { describe, expect, it } from "vitest";
import { clamp, lerp } from "../lib/clamp";

describe("clamp", () => {
  it("keeps values inside the range", () => {
    expect(clamp(0.4, 0, 1)).toBe(0.4);
    expect(clamp(-2, 0, 1)).toBe(0);
    expect(clamp(9, 0, 1)).toBe(1);
  });

  it("rejects NaN by returning min", () => {
    expect(clamp(Number.NaN, 0.2, 0.8)).toBe(0.2);
  });
});

describe("lerp", () => {
  it("interpolates endpoints", () => {
    expect(lerp(0, 10, 0)).toBe(0);
    expect(lerp(0, 10, 1)).toBe(10);
    expect(lerp(0, 10, 0.5)).toBe(5);
  });
});
