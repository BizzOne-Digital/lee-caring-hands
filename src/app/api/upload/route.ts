import { randomUUID } from "crypto";
import { requireAdmin, UnauthorizedError } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { StoredUpload } from "@/models/StoredUpload";
import { allowedMime, detectImageMime, isValidFolder, MAX_STORED_BYTES, uploadUrl } from "@/lib/upload";
import { isSameOrigin, json } from "@/lib/submission";
import { sanitizeText } from "@/lib/utils";


/** Admin-only image upload. Files are stored as Buffers in MongoDB, never on local disk. */
export async function POST(req: Request) {
  try {
    await requireAdmin();
  } catch (e) {
    if (e instanceof UnauthorizedError) return json(401, { success: false, error: "Unauthorized" });
    throw e;
  }
  if (!isSameOrigin(req)) return json(403, { success: false, error: "Request not allowed." });

  const declared = Number(req.headers.get("content-length") ?? 0);
  if (declared > MAX_STORED_BYTES + 64 * 1024) {
    return json(413, { success: false, error: "Image is too large. Please use an image under 4 MB after compression." });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return json(400, { success: false, error: "Invalid upload." });
  }
  const file = form.get("file");
  const folder = form.get("folder");
  if (!isValidFolder(folder)) return json(400, { success: false, error: "Invalid folder." });
  if (!(file instanceof File)) return json(400, { success: false, error: "No file received." });
  if (file.size === 0) return json(400, { success: false, error: "The file is empty." });
  if (file.size > MAX_STORED_BYTES) return json(413, { success: false, error: "Image is too large. Please use an image under 4 MB after compression." });

  const buffer = Buffer.from(await file.arrayBuffer());
  const mime = detectImageMime(buffer);
  if (!mime) return json(415, { success: false, error: "Only JPEG, PNG, WebP and GIF images are allowed." });

  const filename = `${randomUUID()}.${allowedMime[mime]}`;
  try {
    await connectDB();
    await StoredUpload.create({
      folder,
      filename,
      originalName: sanitizeText(file.name || "").slice(0, 200),
      mimeType: mime,
      size: buffer.length,
      data: buffer,
    });
  } catch (err) {
    console.error("[upload] store failed", err instanceof Error ? err.message : err);
    return json(500, { success: false, error: "Upload failed. Please try again." });
  }
  return json(201, { success: true, url: uploadUrl(folder, filename), filename, size: buffer.length, folder });
}
