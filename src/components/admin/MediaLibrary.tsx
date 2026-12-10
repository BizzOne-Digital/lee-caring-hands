"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Copy, RefreshCw, Trash2, UploadCloud, Loader2 } from "lucide-react";
import { deleteMedia, discardUnsavedUpload, replaceMedia } from "@/actions/admin";
import { formatBytes } from "@/lib/utils";
import type { UploadFolder } from "@/config/site";
import { uploadImage } from "./ImageUpload";
import { ActionButton } from "./ActionButton";
import { Badge, smallInput } from "./ui";

export type MediaItem = { url: string; folder: string; filename: string; originalName: string; size: number; createdAt: string; inUse: boolean };

const ACCEPT = "image/jpeg,image/png,image/webp,image/gif";

export function MediaUploader({ folders }: { folders: string[] }) {
  const router = useRouter();
  const [folder, setFolder] = useState(folders[0]);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    for (const file of Array.from(files)) {
      try {
        await uploadImage(file, folder as UploadFolder);
        toast.success(`${file.name} uploaded`);
      } catch (e) {
        toast.error(`${file.name}: ${e instanceof Error ? e.message : "Upload failed"}`);
      }
    }
    setBusy(false);
    if (input.current) input.current.value = "";
    router.refresh();
  };
  return (
    <div
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        onFiles(e.dataTransfer.files);
      }}
      className="flex flex-col items-center gap-4 rounded-2xl border-2 border-dashed border-line bg-white p-6 text-center sm:flex-row sm:text-left"
    >
      {busy ? <Loader2 aria-hidden className="size-10 animate-spin text-brand" /> : <UploadCloud aria-hidden className="size-10 text-brand" />}
      <div className="flex-1">
        <p className="font-bold text-ink">Drag images here or choose files</p>
        <p className="text-sm text-muted">JPEG, PNG, WebP or GIF up to 8 MB. Images are optimized to under 4 MB before upload.</p>
      </div>
      <label className="flex items-center gap-2 text-sm font-semibold">
        Folder
        <select value={folder} onChange={(e) => setFolder(e.target.value)} className={`${smallInput} capitalize`}>
          {folders.map((f) => (
            <option key={f}>{f}</option>
          ))}
        </select>
      </label>
      <button type="button" disabled={busy} onClick={() => input.current?.click()} className="min-h-11 rounded-xl bg-brand-gradient px-5 font-semibold text-white disabled:opacity-60">
        Select files
      </button>
      <input ref={input} type="file" multiple accept={ACCEPT} className="sr-only" aria-label="Select images to upload" onChange={(e) => onFiles(e.target.files)} />
    </div>
  );
}

export function MediaLibrary({ items }: { items: MediaItem[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {items.map((m) => (
        <MediaCard key={m.url} item={m} />
      ))}
    </ul>
  );
}

function MediaCard({ item }: { item: MediaItem }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const replace = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    let newUrl = "";
    try {
      newUrl = (await uploadImage(file, item.folder as UploadFolder)).url; // 1. upload + validate new image
      const res = await replaceMedia(item.url, newUrl); // 2-4. update references, confirm, then remove old
      if (!res.ok) {
        await discardUnsavedUpload(newUrl);
        throw new Error(res.error);
      }
      toast.success(res.message ?? "Image replaced.");
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Replace failed.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  return (
    <li className="overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line">
      <div className="relative aspect-[4/3] bg-warm">
        {/* eslint-disable-next-line @next/next/no-img-element -- admin preview */}
        <img src={item.url} alt={item.originalName || item.filename} loading="lazy" className="h-full w-full object-cover" />
        {busy ? (
          <div className="absolute inset-0 flex items-center justify-center bg-white/80">
            <Loader2 aria-hidden className="size-8 animate-spin text-brand" />
          </div>
        ) : null}
      </div>
      <div className="space-y-2 p-4 text-sm">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate font-semibold text-ink" title={item.originalName || item.filename}>
            {item.originalName || item.filename}
          </p>
          <Badge tone={item.inUse ? "published" : "draft"}>{item.inUse ? "In use" : "Unused"}</Badge>
        </div>
        <p className="text-muted">
          <span className="capitalize">{item.folder}</span> &middot; {formatBytes(item.size)} &middot; {new Date(item.createdAt).toLocaleDateString()}
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() => navigator.clipboard.writeText(`${window.location.origin}${item.url}`).then(() => toast.success("URL copied"), () => toast.error("Could not copy"))}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-line px-3 font-semibold hover:border-brand hover:text-brand"
          >
            <Copy aria-hidden className="size-4" /> Copy URL
          </button>
          <button type="button" disabled={busy} onClick={() => input.current?.click()} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-line px-3 font-semibold hover:border-brand hover:text-brand">
            <RefreshCw aria-hidden className="size-4" /> Replace
          </button>
          <ActionButton
            action={deleteMedia.bind(null, item.url)}
            confirm={item.inUse ? "This image is in use and cannot be removed until it is replaced in your content." : "Remove this image permanently?"}
            variant="danger"
            label="Remove image"
          >
            <Trash2 aria-hidden className="size-4" />
          </ActionButton>
        </div>
        <input ref={input} type="file" accept={ACCEPT} className="sr-only" aria-label="Select replacement image" onChange={(e) => replace(e.target.files?.[0])} />
      </div>
    </li>
  );
}
