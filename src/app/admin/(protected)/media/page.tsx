import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireAdminPage } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { StoredUpload, type StoredUploadDoc } from "@/models/StoredUpload";
import type { QueryFilter } from "mongoose";
import { visibleUploadFolders, type UploadFolder } from "@/config/site";
import { referencedUploadUrls } from "@/lib/references";
import { uploadUrl } from "@/lib/upload";
import { AdminHeader, EmptyState, Pagination, buildQuery } from "@/components/admin/ui";
import { MediaLibrary, MediaUploader, type MediaItem } from "@/components/admin/MediaLibrary";
import { TableSkeleton } from "@/components/shared/Skeletons";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Media" };
const PER_PAGE = 24;
type SP = Promise<Record<string, string | string[] | undefined>>;

export default function MediaPage({ searchParams }: { searchParams: SP }) {
  return (
    <Suspense fallback={<TableSkeleton />}>
      <Media searchParams={searchParams} />
    </Suspense>
  );
}

async function Media({ searchParams }: { searchParams: SP }) {
  await requireAdminPage();
  const sp = await searchParams;
  const folder = (visibleUploadFolders as readonly string[]).includes(String(sp.folder)) ? String(sp.folder) : "";
  const page = Math.max(1, Number.parseInt(String(sp.page ?? "1"), 10) || 1);
  const filter: QueryFilter<StoredUploadDoc> = folder ? { folder: folder as UploadFolder } : { folder: { $in: [...visibleUploadFolders] } };
  await connectDB();
  // Binary data is excluded by default (select: false); only metadata is listed.
  const [total, docs, inUse] = await Promise.all([
    StoredUpload.countDocuments(filter),
    StoredUpload.find(filter).sort({ createdAt: -1 }).skip((page - 1) * PER_PAGE).limit(PER_PAGE).select("folder filename originalName size mimeType createdAt").lean(),
    referencedUploadUrls(),
  ]);
  const items: MediaItem[] = docs.map((d) => {
    const url = uploadUrl(d.folder, d.filename);
    return {
      url,
      folder: d.folder,
      filename: d.filename,
      originalName: d.originalName ?? "",
      size: d.size,
      createdAt: new Date(d.createdAt as Date).toISOString(),
      inUse: inUse.has(url),
    };
  });
  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));
  return (
    <>
      <AdminHeader title="Media Library" description="Images are stored in the database and persist across deployments." />
      <MediaUploader folders={[...visibleUploadFolders]} />
      <nav aria-label="Folders" className="my-6 flex flex-wrap gap-2">
        {["", ...visibleUploadFolders].map((f) => (
          <Link
            key={f || "all"}
            href={buildQuery("/admin/media", { folder: f })}
            aria-current={f === folder ? "page" : undefined}
            className={cn("inline-flex min-h-10 items-center rounded-lg px-4 text-sm font-semibold capitalize", f === folder ? "bg-brand-gradient text-white" : "bg-white ring-1 ring-line hover:text-brand")}
          >
            {f || "All folders"}
          </Link>
        ))}
      </nav>
      {items.length === 0 ? <EmptyState title="No images uploaded yet" /> : <MediaLibrary items={items} />}
      <Pagination page={page} totalPages={totalPages} makeHref={(p) => buildQuery("/admin/media", { folder, page: p })} />
    </>
  );
}
