"use client";

import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import { ImagePlus, Loader2, RefreshCw, Trash2, UploadCloud } from "lucide-react";
import { MAX_SELECT_BYTES, MAX_STORED_BYTES } from "@/lib/upload";
import { resolveImageSrc } from "@/lib/images";
import { formatBytes, cn } from "@/lib/utils";
import type { UploadFolder } from "@/config/site";

const ACCEPT = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_DIMENSION = 2400;

/**
 * Re-encodes an image in the browser so the multipart request stays well under the
 * 4.5 MB Vercel Function limit. GIFs are kept as-is (to preserve animation) and must already be small enough.
 */
export async function compressImage(file: File): Promise<Blob> {
  if (file.type === "image/gif") {
    if (file.size > MAX_STORED_BYTES) throw new Error("GIF images must be under 4 MB. Please use a smaller GIF.");
    return file;
  }
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error("This image could not be read. Please try a different file.");
  });
  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
  let width = Math.round(bitmap.width * scale);
  let height = Math.round(bitmap.height * scale);

  for (let attempt = 0; attempt < 6; attempt++) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Image processing is not supported in this browser.");
    ctx.drawImage(bitmap, 0, 0, width, height);
    const quality = Math.max(0.6, 0.86 - attempt * 0.06);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", quality));
    if (blob && blob.size <= MAX_STORED_BYTES) {
      bitmap.close();
      // If the original was already smaller and a supported format, keep the smaller one.
      return file.size < blob.size && file.size <= MAX_STORED_BYTES ? file : blob;
    }
    if (attempt >= 2) {
      width = Math.round(width * 0.8);
      height = Math.round(height * 0.8);
    }
  }
  bitmap.close();
  throw new Error("This image could not be compressed below 4 MB without losing too much quality. Please choose a smaller image.");
}

export async function uploadImage(file: File, folder: UploadFolder): Promise<{ url: string; size: number }> {
  if (!ACCEPT.includes(file.type)) throw new Error("Only JPEG, PNG, WebP and GIF images are allowed.");
  if (file.size > MAX_SELECT_BYTES) throw new Error("Please choose an image under 8 MB.");
  const blob = await compressImage(file);
  const ext = blob.type === "image/webp" ? "webp" : file.name.split(".").pop() || "img";
  const fd = new FormData();
  fd.append("file", blob, `${file.name.replace(/\.[^.]+$/, "")}.${ext}`);
  fd.append("folder", folder);
  const res = await fetch("/api/upload", { method: "POST", body: fd });
  const data = (await res.json().catch(() => ({}))) as { success?: boolean; url?: string; size?: number; error?: string };
  if (!res.ok || !data.success || !data.url) throw new Error(data.error || "Upload failed. Please try again.");
  return { url: data.url, size: data.size ?? blob.size };
}

export function ImageUpload({
  value,
  onChange,
  folder = "pages",
  label = "Image",
  aspect = "aspect-[16/10]",
}: {
  value: string;
  onChange: (url: string) => void;
  folder?: UploadFolder;
  label?: string;
  aspect?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);

  const handleFile = useCallback(
    async (file: File | undefined) => {
      if (!file) return;
      setBusy(true);
      try {
        const { url, size } = await uploadImage(file, folder);
        onChange(url);
        toast.success(`Image uploaded (${formatBytes(size)}). Save to publish it.`);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Upload failed.");
      } finally {
        setBusy(false);
        if (inputRef.current) inputRef.current.value = "";
      }
    },
    [folder, onChange]
  );

  return (
    <div>
      <p className="mb-1.5 text-[15px] font-semibold text-ink">{label}</p>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFile(e.dataTransfer.files?.[0]);
        }}
        className={cn(
          "relative overflow-hidden rounded-2xl border-2 border-dashed bg-warm transition",
          aspect,
          dragging ? "border-brand bg-blush" : "border-line"
        )}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element -- admin preview of arbitrary uploads
          <img src={resolveImageSrc(value)} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center text-muted hover:text-brand"
          >
            <UploadCloud aria-hidden className="size-9" />
            <span className="text-[15px] font-semibold">Drag and drop or click to select</span>
            <span className="text-[13px]">JPEG, PNG, WebP or GIF, up to 8 MB (compressed automatically)</span>
          </button>
        )}
        {busy ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/85 text-ink" role="status">
            <Loader2 aria-hidden className="size-8 animate-spin text-brand" />
            <span className="text-sm font-semibold">Optimizing and uploading...</span>
          </div>
        ) : null}
      </div>
      <input ref={inputRef} type="file" accept={ACCEPT.join(",")} className="sr-only" aria-label={`Select ${label}`} onChange={(e) => handleFile(e.target.files?.[0])} />
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" disabled={busy} onClick={() => inputRef.current?.click()} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-sm font-semibold hover:border-brand hover:text-brand">
          {value ? <RefreshCw aria-hidden className="size-4" /> : <ImagePlus aria-hidden className="size-4" />}
          {value ? "Replace" : "Upload"}
        </button>
        {value ? (
          <button type="button" disabled={busy} onClick={() => onChange("")} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-sm font-semibold text-brand hover:bg-blush">
            <Trash2 aria-hidden className="size-4" />
            Remove
          </button>
        ) : null}
      </div>
    </div>
  );
}
