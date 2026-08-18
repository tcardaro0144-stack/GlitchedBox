import { describe, expect, it } from "vitest";
import { detectSourceKind, kindLabel } from "./fileTypes";

describe("detectSourceKind", () => {
  it("classifies by mime and extension", () => {
    expect(detectSourceKind({ name: "shot.png", type: "image/png" })).toBe("image");
    expect(detectSourceKind({ name: "notes.nfo", type: "" })).toBe("text");
    expect(detectSourceKind({ name: "loop.wav", type: "audio/wav" })).toBe("audio");
    expect(detectSourceKind({ name: "secret.bin", type: "application/octet-stream" })).toBe(
      "unknown",
    );
  });
});

describe("kindLabel", () => {
  it("uses bus names", () => {
    expect(kindLabel("image")).toBe("VIDEO IN");
    expect(kindLabel("text")).toBe("TELETEXT");
    expect(kindLabel("audio")).toBe("AUDIO BUS");
  });
});
