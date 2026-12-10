export const PLACEHOLDER_IMAGE = "/images/misc/placeholder.webp";

/** Accepts only bundled images and MongoDB-served uploads; anything else (e.g. legacy local paths) falls back. */
export function resolveImageSrc(src: unknown): string {
  if (typeof src !== "string" || !src) return PLACEHOLDER_IMAGE;
  if (src.includes("..")) return PLACEHOLDER_IMAGE;
  if (src.startsWith("/images/") || src.startsWith("/api/uploads/")) return src;
  return PLACEHOLDER_IMAGE;
}
