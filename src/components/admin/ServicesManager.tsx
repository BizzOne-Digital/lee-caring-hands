"use client";

import { useState } from "react";
import { Plus, Pencil, Trash2, ArrowUp, ArrowDown, Eye, EyeOff, X, Save, Loader2 } from "lucide-react";
import { deleteService, reorderServices, saveService, toggleServicePublished } from "@/actions/admin";
import { serviceIcons, type ServiceIcon as ServiceIconName } from "@/config/site";
import { resolveImageSrc } from "@/lib/images";
import { ServiceIcon } from "@/components/shared/ServiceIcon";
import { ImageUpload } from "./ImageUpload";
import { ActionButton, useAdminAction } from "./ActionButton";
import { Badge, Card, EmptyState, smallInput } from "./ui";

export type AdminService = {
  _id: string;
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  image: string;
  icon: string;
  features: string[];
  displayOrder: number;
  isPublished: boolean;
};

const blank = (order: number): Omit<AdminService, "_id"> => ({
  title: "",
  slug: "",
  shortDescription: "",
  description: "",
  image: "",
  icon: "heart",
  features: [],
  displayOrder: order,
  isPublished: false,
});

export function ServicesManager({ services }: { services: AdminService[] }) {
  const [editing, setEditing] = useState<{ id: string | null; data: Omit<AdminService, "_id"> } | null>(null);

  const move = (index: number, dir: -1 | 1) => {
    const ids = services.map((s) => s._id);
    const j = index + dir;
    if (j < 0 || j >= ids.length) return Promise.resolve({ ok: true as const });
    [ids[index], ids[j]] = [ids[j], ids[index]];
    return reorderServices(ids);
  };

  return (
    <div className="space-y-6">
      {!editing ? (
        <button
          type="button"
          onClick={() => setEditing({ id: null, data: blank(services.length) })}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-gradient px-5 font-semibold text-white"
        >
          <Plus aria-hidden className="size-5" /> Add service
        </button>
      ) : (
        <ServiceForm
          id={editing.id}
          initial={editing.data}
          onClose={() => setEditing(null)}
        />
      )}

      {services.length === 0 ? (
        <EmptyState title="No services yet" text="Add a service or run the seed script to load the proposed draft services." />
      ) : (
        <ul className="space-y-3">
          {services.map((s, i) => (
            <li key={s._id} className="flex flex-col gap-4 rounded-2xl bg-white p-4 shadow-card ring-1 ring-line sm:flex-row sm:items-center">
              {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail */}
              <img src={resolveImageSrc(s.image)} alt="" className="h-20 w-28 shrink-0 rounded-xl object-cover" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <ServiceIcon name={s.icon} className="size-5 text-brand" />
                  <p className="font-bold text-ink">{s.title}</p>
                  <Badge tone={s.isPublished ? "published" : "draft"}>{s.isPublished ? "Published" : "Draft"}</Badge>
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-muted">{s.shortDescription}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <ActionButton action={() => move(i, -1)} label="Move up">
                  <ArrowUp aria-hidden className="size-4" />
                </ActionButton>
                <ActionButton action={() => move(i, 1)} label="Move down">
                  <ArrowDown aria-hidden className="size-4" />
                </ActionButton>
                <ActionButton action={toggleServicePublished.bind(null, s._id, !s.isPublished)}>
                  {s.isPublished ? <EyeOff aria-hidden className="size-4" /> : <Eye aria-hidden className="size-4" />}
                  {s.isPublished ? "Unpublish" : "Publish"}
                </ActionButton>
                <button
                  type="button"
                  onClick={() => {
                    const { _id, ...data } = s;
                    setEditing({ id: _id, data });
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-sm font-semibold hover:border-brand hover:text-brand"
                >
                  <Pencil aria-hidden className="size-4" /> Edit
                </button>
                <ActionButton action={deleteService.bind(null, s._id)} confirm={`Delete "${s.title}"? This cannot be undone.`} variant="danger" label={`Delete ${s.title}`}>
                  <Trash2 aria-hidden className="size-4" />
                </ActionButton>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ServiceForm({ id, initial, onClose }: { id: string | null; initial: Omit<AdminService, "_id">; onClose: () => void }) {
  const [data, setData] = useState(initial);
  const [featureText, setFeatureText] = useState(initial.features.join("\n"));
  const { pending, run } = useAdminAction();
  const set = <K extends keyof typeof data>(k: K, v: (typeof data)[K]) => setData((d) => ({ ...d, [k]: v }));

  return (
    <Card>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const features = featureText.split("\n").map((f) => f.trim()).filter(Boolean);
          run(() => saveService(id, { ...data, icon: data.icon as ServiceIconName, features }), { onSuccess: onClose });
        }}
        className="space-y-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-sans text-xl font-bold">{id ? "Edit service" : "New service"}</h2>
          <button type="button" onClick={onClose} aria-label="Close form" className="inline-flex size-10 items-center justify-center rounded-lg hover:bg-blush">
            <X aria-hidden className="size-5" />
          </button>
        </div>
        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-[15px] font-semibold">Title *</span>
              <input required maxLength={120} value={data.title} onChange={(e) => set("title", e.target.value)} className={smallInput} />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-[15px] font-semibold">URL slug (auto from title if empty)</span>
              <input maxLength={120} value={data.slug} onChange={(e) => set("slug", e.target.value.toLowerCase())} pattern="[a-z0-9]+(-[a-z0-9]+)*" className={smallInput} />
            </label>
            <label className="flex flex-col gap-1.5 sm:col-span-2">
              <span className="text-[15px] font-semibold">Short description (cards) *</span>
              <input required maxLength={300} value={data.shortDescription} onChange={(e) => set("shortDescription", e.target.value)} className={smallInput} />
            </label>
            <label className="flex flex-col gap-1.5 sm:col-span-2">
              <span className="text-[15px] font-semibold">Full description *</span>
              <textarea required rows={4} maxLength={3000} value={data.description} onChange={(e) => set("description", e.target.value)} className={`${smallInput} py-2.5`} />
            </label>
            <label className="flex flex-col gap-1.5 sm:col-span-2">
              <span className="text-[15px] font-semibold">Features (one per line)</span>
              <textarea rows={4} value={featureText} onChange={(e) => setFeatureText(e.target.value)} className={`${smallInput} py-2.5`} />
            </label>
            <fieldset className="sm:col-span-2">
              <legend className="mb-2 text-[15px] font-semibold">Icon</legend>
              <div className="flex flex-wrap gap-2">
                {serviceIcons.map((ic) => (
                  <label key={ic} className={`inline-flex size-12 cursor-pointer items-center justify-center rounded-xl ring-1 ${data.icon === ic ? "bg-brand text-white ring-brand" : "bg-white text-brand ring-line"}`}>
                    <input type="radio" name="icon" value={ic} checked={data.icon === ic} onChange={() => set("icon", ic)} className="sr-only" />
                    <ServiceIcon name={ic} className="size-6" />
                    <span className="sr-only">{ic}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="flex items-center gap-3 sm:col-span-2">
              <input type="checkbox" checked={data.isPublished} onChange={(e) => set("isPublished", e.target.checked)} className="size-5 accent-brand" />
              <span className="text-[15px] font-semibold">Published (confirmed with business owner)</span>
            </label>
          </div>
          <ImageUpload label="Service image" value={data.image} onChange={(url) => set("image", url)} folder="pages" aspect="aspect-[4/3]" />
        </div>
        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className="min-h-11 rounded-xl border border-line px-5 font-semibold">
            Cancel
          </button>
          <button type="submit" disabled={pending} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-gradient px-5 font-semibold text-white disabled:opacity-60">
            {pending ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <Save aria-hidden className="size-4" />}
            Save service
          </button>
        </div>
      </form>
    </Card>
  );
}
