import { describe, expect, it } from "vitest";
import { stamp } from "./download";

describe("stamp", () => {
  it("builds a dated glitchbox filename", () => {
    const name = stamp("glitchbox-frame", "png");
    expect(name.startsWith("glitchbox-frame-")).toBe(true);
    expect(name.endsWith(".png")).toBe(true);
  });
});
