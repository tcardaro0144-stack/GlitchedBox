import { describe, expect, it } from "vitest";
import { imageDataToAscii, luminance, pixelToChar } from "./ascii";

describe("ascii burn", () => {
  it("maps dark pixels to space and bright pixels to dense glyphs", () => {
    expect(pixelToChar(0, 0, 0)).toBe(" ");
    expect(pixelToChar(255, 255, 255)).toBe("@");
    expect(luminance(255, 0, 0)).toBeGreaterThan(0);
  });

  it("samples a grid into rows", () => {
    const data = {
      width: 2,
      height: 2,
      data: [0, 0, 0, 255, 255, 255, 255, 255, 0, 0, 0, 255, 255, 255, 255, 255],
    };
    const ascii = imageDataToAscii(data, 2, 2);
    expect(ascii.split("\n")).toHaveLength(2);
    expect(ascii).toContain("@");
  });
});
