import { connectDB, isDbConfigured } from "@/lib/mongodb";
import { StoredUpload } from "@/models/StoredUpload";
import { isValidFilename, isValidFolder } from "@/lib/upload";


const notFound = () => new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });

/** Serves an uploaded image from MongoDB. Filenames are unique UUIDs, so responses are immutable. */
export async function GET(_req: Request, ctx: { params: Promise<{ folder: string; filename: string }> }) {
  const { folder, filename } = await ctx.params;
  // Strict whitelist + generated-name pattern rejects traversal, separators and encoded tricks.
  if (!isValidFolder(folder) || !isValidFilename(filename)) return notFound();
  if (!isDbConfigured()) return notFound();
  try {
    await connectDB();
    const doc = await StoredUpload.findOne({ folder, filename }).select("+data mimeType size").lean();
    if (!doc?.data) return notFound();
    const raw = doc.data as unknown as Buffer | { buffer: ArrayBuffer };
    const bytes = Buffer.isBuffer(raw) ? raw : Buffer.from((raw as { buffer: ArrayBuffer }).buffer);
    return new Response(new Uint8Array(bytes), {
      status: 200,
      headers: {
        "Content-Type": doc.mimeType,
        "Content-Length": String(bytes.length),
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'",
        "Content-Disposition": "inline",
      },
    });
  } catch (err) {
    console.error("[uploads] read failed", err instanceof Error ? err.message : err);
    return new Response("Error", { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}
