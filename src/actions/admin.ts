"use server";

import { revalidatePath, updateTag } from "next/cache";
import { Types } from "mongoose";
import { z } from "zod";
import { requireAdmin, UnauthorizedError } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { tags } from "@/lib/cache";
import { pageRegistry, pageSlugs, type PageSlug } from "@/config/content";
import { faqSchema, imageUrlSchema, serviceSchema, settingsSchema, statusSchema, type ServiceInput, type SettingsInput } from "@/lib/validations";
import { sanitizeText, slugify } from "@/lib/utils";
import { parseUploadUrl } from "@/lib/upload";
import { deleteUploadsIfUnreferenced, referencedUploadUrls, replaceUploadReferences } from "@/lib/references";
import { PageContent } from "@/models/PageContent";
import { Service } from "@/models/Service";
import { FAQ } from "@/models/FAQ";
import { Appointment } from "@/models/Appointment";
import { ContactMessage } from "@/models/ContactMessage";
import { SiteSettings } from "@/models/SiteSettings";
import { StoredUpload } from "@/models/StoredUpload";

export type ActionResult = { ok: true; message?: string } | { ok: false; error: string };

/** Wraps every admin mutation: authorization first, generic errors out. */
async function guarded(fn: () => Promise<ActionResult>): Promise<ActionResult> {
  try {
    await requireAdmin();
    await connectDB();
    return await fn();
  } catch (err) {
    if (err instanceof UnauthorizedError) return { ok: false, error: "Your session has expired. Please sign in again." };
    if (err instanceof z.ZodError) return { ok: false, error: err.issues[0]?.message ?? "Invalid input." };
    if (err && typeof err === "object" && "code" in err && (err as { code: number }).code === 11000) {
      return { ok: false, error: "An item with this name already exists." };
    }
    console.error("[admin action] failed", err instanceof Error ? err.message : err);
    return { ok: false, error: "Something went wrong. Please try again." };
  }
}

const objectId = z.string().refine((v) => Types.ObjectId.isValid(v), "Invalid id");

/** Pages that show services or global CTA content are refreshed through their tags. */
function expireServices() {
  updateTag(tags.services);
  revalidatePath("/admin/services");
}

/* ----------------------------- Page content ----------------------------- */

export async function savePageContent(slug: PageSlug, values: Record<string, string>, seo: { seoTitle: string; seoDescription: string }) {
  return guarded(async () => {
    if (!pageSlugs.includes(slug)) return { ok: false, error: "Unknown page." };
    const reg = pageRegistry[slug];
    const sections: Record<string, string> = {};
    for (const field of reg.fields) {
      const raw = values[field.key];
      if (typeof raw !== "string") continue;
      if (field.type === "image") {
        sections[field.key] = imageUrlSchema.parse(raw);
      } else {
        const max = field.type === "textarea" ? 2000 : 200;
        const v = sanitizeText(raw).slice(0, max);
        sections[field.key] = v;
      }
    }
    const seoTitle = sanitizeText(seo.seoTitle ?? "").slice(0, 120);
    const seoDescription = sanitizeText(seo.seoDescription ?? "").slice(0, 300);

    const previous = await PageContent.findOne({ slug }).select("sections").lean();
    const oldImages = Object.values((previous?.sections ?? {}) as Record<string, unknown>).filter(
      (v): v is string => typeof v === "string" && v.startsWith("/api/uploads/")
    );

    await PageContent.updateOne({ slug }, { $set: { slug, title: reg.title, sections, seoTitle, seoDescription } }, { upsert: true });
    updateTag(tags.page(slug));
    revalidatePath("/admin/pages");
    // Only after the new URLs are saved: remove replaced uploads nothing else uses.
    await deleteUploadsIfUnreferenced(oldImages.filter((u) => !Object.values(sections).includes(u)));
    return { ok: true, message: "Page content saved and published." };
  });
}

/* -------------------------------- Services ------------------------------- */

export async function saveService(id: string | null, input: ServiceInput) {
  return guarded(async () => {
    const data = serviceSchema.parse(input);
    const slug = data.slug || slugify(data.title);
    if (!slug) return { ok: false, error: "Please enter a title." };
    const doc = { ...data, slug };
    let oldImage = "";
    if (id) {
      objectId.parse(id);
      const prev = await Service.findById(id).select("image").lean();
      if (!prev) return { ok: false, error: "Service not found." };
      oldImage = prev.image ?? "";
      await Service.updateOne({ _id: id }, { $set: doc }, { runValidators: true });
    } else {
      await Service.create(doc);
    }
    expireServices();
    if (oldImage && oldImage !== doc.image) await deleteUploadsIfUnreferenced([oldImage]);
    return { ok: true, message: id ? "Service updated." : "Service created." };
  });
}

export async function deleteService(id: string) {
  return guarded(async () => {
    objectId.parse(id);
    const prev = await Service.findByIdAndDelete(id).select("image").lean();
    if (!prev) return { ok: false, error: "Service not found." };
    expireServices();
    if (prev.image) await deleteUploadsIfUnreferenced([prev.image]);
    return { ok: true, message: "Service deleted." };
  });
}

export async function toggleServicePublished(id: string, isPublished: boolean) {
  return guarded(async () => {
    objectId.parse(id);
    await Service.updateOne({ _id: id }, { $set: { isPublished: Boolean(isPublished) } });
    expireServices();
    return { ok: true, message: isPublished ? "Service published." : "Service unpublished." };
  });
}

/** Persists a full ordering (ids in display order). */
export async function reorderServices(ids: string[]) {
  return guarded(async () => {
    z.array(objectId).max(100).parse(ids);
    await Service.bulkWrite(ids.map((id, i) => ({ updateOne: { filter: { _id: id }, update: { $set: { displayOrder: i } } } })));
    expireServices();
    return { ok: true, message: "Order updated." };
  });
}

/* ---------------------------------- FAQs --------------------------------- */

export async function saveFaq(id: string | null, input: z.input<typeof faqSchema>) {
  return guarded(async () => {
    const data = faqSchema.parse(input);
    if (id) {
      objectId.parse(id);
      await FAQ.updateOne({ _id: id }, { $set: data }, { runValidators: true });
    } else {
      await FAQ.create(data);
    }
    updateTag(tags.faqs);
    revalidatePath("/admin/faqs");
    return { ok: true, message: id ? "FAQ updated." : "FAQ created." };
  });
}

export async function deleteFaq(id: string) {
  return guarded(async () => {
    objectId.parse(id);
    await FAQ.deleteOne({ _id: id });
    updateTag(tags.faqs);
    revalidatePath("/admin/faqs");
    return { ok: true, message: "FAQ deleted." };
  });
}

export async function reorderFaqs(ids: string[]) {
  return guarded(async () => {
    z.array(objectId).max(200).parse(ids);
    await FAQ.bulkWrite(ids.map((id, i) => ({ updateOne: { filter: { _id: id }, update: { $set: { displayOrder: i } } } })));
    updateTag(tags.faqs);
    revalidatePath("/admin/faqs");
    return { ok: true, message: "Order updated." };
  });
}

/* ------------------------------ Appointments ----------------------------- */

export async function updateAppointmentStatus(id: string, status: string) {
  return guarded(async () => {
    objectId.parse(id);
    const s = statusSchema.parse(status);
    await Appointment.updateOne({ _id: id }, { $set: { status: s } });
    revalidatePath("/admin/appointments");
    revalidatePath("/admin");
    return { ok: true, message: `Status changed to ${s}.` };
  });
}

export async function deleteAppointment(id: string) {
  return guarded(async () => {
    objectId.parse(id);
    await Appointment.deleteOne({ _id: id });
    revalidatePath("/admin/appointments");
    revalidatePath("/admin");
    return { ok: true, message: "Appointment request deleted." };
  });
}

/* -------------------------------- Messages ------------------------------- */

export async function updateMessage(id: string, patch: { isRead?: boolean; isArchived?: boolean }) {
  return guarded(async () => {
    objectId.parse(id);
    const set: Record<string, boolean> = {};
    if (typeof patch.isRead === "boolean") set.isRead = patch.isRead;
    if (typeof patch.isArchived === "boolean") set.isArchived = patch.isArchived;
    await ContactMessage.updateOne({ _id: id }, { $set: set });
    revalidatePath("/admin/messages");
    revalidatePath("/admin");
    return { ok: true };
  });
}

export async function deleteMessage(id: string) {
  return guarded(async () => {
    objectId.parse(id);
    await ContactMessage.deleteOne({ _id: id });
    revalidatePath("/admin/messages");
    revalidatePath("/admin");
    return { ok: true, message: "Message deleted." };
  });
}

/* --------------------------------- Media --------------------------------- */

function expireEverythingThatShowsImages(changed: { pages: string[]; services: boolean; settings: boolean }) {
  changed.pages.forEach((slug) => updateTag(tags.page(slug)));
  if (changed.services) updateTag(tags.services);
  if (changed.settings) updateTag(tags.settings);
}

/** Replace: the new file is already uploaded. Re-point references, confirm, then remove the old file. */
export async function replaceMedia(oldUrl: string, newUrl: string) {
  return guarded(async () => {
    if (!parseUploadUrl(oldUrl) || !parseUploadUrl(newUrl)) return { ok: false, error: "Invalid image URL." };
    const target = parseUploadUrl(newUrl)!;
    const exists = await StoredUpload.exists({ folder: target.folder, filename: target.filename });
    if (!exists) return { ok: false, error: "The new image was not found. Please upload it again." };
    const changed = await replaceUploadReferences(oldUrl, newUrl);
    expireEverythingThatShowsImages(changed);
    const removed = await deleteUploadsIfUnreferenced([oldUrl]);
    revalidatePath("/admin/media");
    return { ok: true, message: removed ? "Image replaced everywhere it was used." : "Image replaced." };
  });
}

export async function deleteMedia(url: string) {
  return guarded(async () => {
    const parsed = parseUploadUrl(url);
    if (!parsed) return { ok: false, error: "Invalid image URL." };
    const inUse = await referencedUploadUrls();
    if (inUse.has(url)) return { ok: false, error: "This image is in use on the website. Replace it in the content first." };
    await StoredUpload.deleteOne(parsed);
    revalidatePath("/admin/media");
    return { ok: true, message: "Image removed." };
  });
}

/** Used by the upload widget when an image is uploaded but the form is abandoned or the image removed before saving. */
export async function discardUnsavedUpload(url: string) {
  return guarded(async () => {
    if (!parseUploadUrl(url)) return { ok: true };
    await deleteUploadsIfUnreferenced([url]);
    return { ok: true };
  });
}

/* -------------------------------- Settings ------------------------------- */

export async function saveSettings(input: SettingsInput) {
  return guarded(async () => {
    const data = settingsSchema.parse(input);
    const prev = await SiteSettings.findOne({ key: "main" }).select("logo seo.ogImage").lean();
    await SiteSettings.updateOne({ key: "main" }, { $set: { ...data, key: "main" } }, { upsert: true, runValidators: true });
    updateTag(tags.settings);
    revalidatePath("/admin/settings");
    const old = [prev?.logo, prev?.seo?.ogImage].filter((u): u is string => !!u && u !== data.logo && u !== data.seo.ogImage);
    await deleteUploadsIfUnreferenced(old);
    return { ok: true, message: "Settings saved." };
  });
}
