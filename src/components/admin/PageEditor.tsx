"use client";

import { useMemo, useState } from "react";
import { Save, Loader2 } from "lucide-react";
import { savePageContent } from "@/actions/admin";
import type { PageSlug, FieldType } from "@/config/content";
import { ImageUpload } from "./ImageUpload";
import { useAdminAction } from "./ActionButton";
import { Card, smallInput } from "./ui";

type Field = { key: string; label: string; type: FieldType; group: string };

export function PageEditor({
  slug,
  fields,
  initial,
  initialSeo,
  hasSeo,
  updatedAt,
}: {
  slug: PageSlug;
  fields: Field[];
  initial: Record<string, string>;
  initialSeo: { seoTitle: string; seoDescription: string };
  hasSeo: boolean;
  updatedAt: string | null;
}) {
  const [values, setValues] = useState(initial);
  const [seo, setSeo] = useState(initialSeo);
  const { pending, run } = useAdminAction();
  const groups = useMemo(() => [...new Set(fields.map((f) => f.group))], [fields]);
  const set = (k: string, v: string) => setValues((prev) => ({ ...prev, [k]: v }));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        run(() => savePageContent(slug, values, seo));
      }}
      className="space-y-6"
    >
      {groups.map((g) => (
        <Card key={g}>
          <h2 className="mb-5 font-sans text-lg font-bold">{g}</h2>
          <div className="grid gap-5 md:grid-cols-2">
            {fields
              .filter((f) => f.group === g)
              .map((f) =>
                f.type === "image" ? (
                  <div key={f.key} className="md:col-span-1">
                    <ImageUpload label={f.label} value={values[f.key] ?? ""} onChange={(url) => set(f.key, url)} folder="pages" />
                    <p className="mt-1 text-xs text-muted">Leave empty to use the default image.</p>
                  </div>
                ) : (
                  <label key={f.key} className={`flex flex-col gap-1.5 ${f.type === "textarea" ? "md:col-span-2" : ""}`}>
                    <span className="text-[15px] font-semibold text-ink">{f.label}</span>
                    {f.type === "textarea" ? (
                      <textarea rows={4} maxLength={2000} value={values[f.key] ?? ""} onChange={(e) => set(f.key, e.target.value)} className={`${smallInput} py-2.5`} />
                    ) : (
                      <input maxLength={200} value={values[f.key] ?? ""} onChange={(e) => set(f.key, e.target.value)} className={smallInput} />
                    )}
                  </label>
                )
              )}
          </div>
        </Card>
      ))}
      {hasSeo ? (
        <Card>
          <h2 className="mb-5 font-sans text-lg font-bold">SEO</h2>
          <div className="grid gap-5">
            <label className="flex flex-col gap-1.5">
              <span className="text-[15px] font-semibold">SEO title ({seo.seoTitle.length}/60 recommended)</span>
              <input maxLength={120} value={seo.seoTitle} onChange={(e) => setSeo({ ...seo, seoTitle: e.target.value })} className={smallInput} />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-[15px] font-semibold">Meta description ({seo.seoDescription.length}/160 recommended)</span>
              <textarea rows={3} maxLength={300} value={seo.seoDescription} onChange={(e) => setSeo({ ...seo, seoDescription: e.target.value })} className={`${smallInput} py-2.5`} />
            </label>
          </div>
        </Card>
      ) : null}
      <div className="sticky bottom-4 flex items-center justify-between gap-4 rounded-2xl bg-white p-4 shadow-soft ring-1 ring-line">
        <p className="text-sm text-muted">{updatedAt ? `Last saved ${new Date(updatedAt).toLocaleString()}` : "Showing default content (not yet saved)"}</p>
        <button type="submit" disabled={pending} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-gradient px-5 font-semibold text-white disabled:opacity-60">
          {pending ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <Save aria-hidden className="size-4" />}
          Save and publish
        </button>
      </div>
    </form>
  );
}
