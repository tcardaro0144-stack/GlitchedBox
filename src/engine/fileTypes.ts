export type SourceKind = "image" | "text" | "audio" | "unknown";

const IMAGE_EXT = [".png", ".jpg", ".jpeg", ".gif", ".webp", ".bmp", ".svg"];
const TEXT_EXT = [".txt", ".md", ".asc", ".nfo", ".csv", ".json", ".html"];
const AUDIO_EXT = [".mp3", ".wav", ".ogg", ".flac", ".m4a", ".aac", ".webm"];

function extensionOf(name: string): string {
  const i = name.lastIndexOf(".");
  return i >= 0 ? name.slice(i).toLowerCase() : "";
}

export function detectSourceKind(file: { name: string; type: string }): SourceKind {
  const type = file.type.toLowerCase();
  const ext = extensionOf(file.name);

  if (type.startsWith("image/") || IMAGE_EXT.includes(ext)) return "image";
  if (type.startsWith("audio/") || AUDIO_EXT.includes(ext)) return "audio";
  if (type.startsWith("text/") || TEXT_EXT.includes(ext)) return "text";
  return "unknown";
}

export function kindLabel(kind: SourceKind): string {
  switch (kind) {
    case "image":
      return "VIDEO IN";
    case "text":
      return "TELETEXT";
    case "audio":
      return "AUDIO BUS";
    default:
      return "UNKNOWN";
  }
}
