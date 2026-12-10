import "server-only";
import { connectDB } from "@/lib/mongodb";
import { PageContent } from "@/models/PageContent";
import { Service } from "@/models/Service";
import { SiteSettings } from "@/models/SiteSettings";
import { StoredUpload } from "@/models/StoredUpload";
import { parseUploadUrl } from "@/lib/upload";

/** Every upload URL currently referenced by content. */
export async function referencedUploadUrls(): Promise<Set<string>> {
  await connectDB();
  const [pages, services, settings] = await Promise.all([
    PageContent.find().select("sections").lean(),
    Service.find().select("image").lean(),
    SiteSettings.find().select("logo seo.ogImage").lean(),
  ]);
  const urls = new Set<string>();
  const add = (v: unknown) => typeof v === "string" && v.startsWith("/api/uploads/") && urls.add(v);
  for (const p of pages) Object.values((p.sections ?? {}) as Record<string, unknown>).forEach(add);
  for (const s of services) add(s.image);
  for (const s of settings) {
    add(s.logo);
    add(s.seo?.ogImage);
  }
  return urls;
}

/** Deletes uploads only once nothing references them. Call AFTER the replacement URL is saved. */
export async function deleteUploadsIfUnreferenced(urls: Iterable<string>): Promise<number> {
  const candidates = [...new Set(urls)].map(parseUploadUrl).filter((x): x is NonNullable<typeof x> => x !== null);
  if (candidates.length === 0) return 0;
  const inUse = await referencedUploadUrls();
  let removed = 0;
  for (const c of candidates) {
    if (inUse.has(`/api/uploads/${c.folder}/${c.filename}`)) continue;
    const r = await StoredUpload.deleteOne({ folder: c.folder, filename: c.filename });
    removed += r.deletedCount ?? 0;
  }
  return removed;
}

/** Points every reference of oldUrl to newUrl. Returns which content areas changed. */
export async function replaceUploadReferences(oldUrl: string, newUrl: string) {
  await connectDB();
  const changed = { pages: [] as string[], services: false, settings: false };
  const pages = await PageContent.find().select("slug sections").lean();
  for (const p of pages) {
    const sections = { ...((p.sections ?? {}) as Record<string, unknown>) };
    let hit = false;
    for (const [k, v] of Object.entries(sections)) {
      if (v === oldUrl) {
        sections[k] = newUrl;
        hit = true;
      }
    }
    if (hit) {
      await PageContent.updateOne({ _id: p._id }, { $set: { sections } });
      changed.pages.push(p.slug);
    }
  }
  const s = await Service.updateMany({ image: oldUrl }, { $set: { image: newUrl } });
  changed.services = (s.modifiedCount ?? 0) > 0;
  const a = await SiteSettings.updateMany({ logo: oldUrl }, { $set: { logo: newUrl } });
  const b = await SiteSettings.updateMany({ "seo.ogImage": oldUrl }, { $set: { "seo.ogImage": newUrl } });
  changed.settings = (a.modifiedCount ?? 0) + (b.modifiedCount ?? 0) > 0;
  return changed;
}
