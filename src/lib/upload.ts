import { uploadFolders, type UploadFolder } from "@/config/site";

export const MAX_SELECT_BYTES = 8 * 1024 * 1024; // what the admin may pick before client-side compression
export const MAX_STORED_BYTES = 4 * 1024 * 1024; // what may be sent to / stored by the Vercel Function (4.5 MB platform limit)

export const allowedMime = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
} as const;
export type AllowedMime = keyof typeof allowedMime;

export function isValidFolder(folder: unknown): folder is UploadFolder {
  return typeof folder === "string" && (uploadFolders as readonly string[]).includes(folder);
}

/** Only generated names are valid: uuid + allowed extension. Rejects traversal and separators by construction. */
export function isValidFilename(name: unknown): name is string {
  return typeof name === "string" && /^[a-f0-9-]{36}\.(jpg|png|webp|gif)$/.test(name);
}

/** Detect the real image type from magic bytes. Returns null for anything else (including SVG). */
export function detectImageMime(buf: Uint8Array): AllowedMime | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47 && buf[4] === 0x0d && buf[5] === 0x0a && buf[6] === 0x1a && buf[7] === 0x0a)
    return "image/png";
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38) return "image/gif";
  if (
    buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46 &&
    buf[8] === 0x57 && buf[9] === 0x45 && buf[10] === 0x42 && buf[11] === 0x50
  )
    return "image/webp";
  return null;
}

export function uploadUrl(folder: string, filename: string) {
  return `/api/uploads/${folder}/${filename}`;
}

export function parseUploadUrl(url: string): { folder: UploadFolder; filename: string } | null {
  const m = /^\/api\/uploads\/([a-z]+)\/([^/]+)$/.exec(url);
  if (!m || !isValidFolder(m[1]) || !isValidFilename(m[2])) return null;
  return { folder: m[1], filename: m[2] };
}
