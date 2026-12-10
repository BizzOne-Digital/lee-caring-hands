"use client";

import { useState } from "react";
import { Plus, Save, Loader2, Trash2 } from "lucide-react";
import { saveSettings } from "@/actions/admin";
import type { SettingsInput } from "@/lib/validations";
import { ImageUpload } from "./ImageUpload";
import { useAdminAction } from "./ActionButton";
import { Card, smallInput } from "./ui";

export function SettingsForm({ initial }: { initial: SettingsInput }) {
  const [s, setS] = useState(initial);
  const { pending, run } = useAdminAction();
  const text = (k: "businessName" | "phone" | "email" | "whatsapp", label: string, type = "text") => (
    <label className="flex flex-col gap-1.5">
      <span className="text-[15px] font-semibold">{label}</span>
      <input type={type} value={s[k]} onChange={(e) => setS({ ...s, [k]: e.target.value })} className={smallInput} />
    </label>
  );
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        run(() => saveSettings(s));
      }}
      className="space-y-6"
    >
      <Card>
        <h2 className="mb-5 font-sans text-lg font-bold">Business details</h2>
        <div className="grid gap-5 md:grid-cols-2">
          {text("businessName", "Business name")}
          {text("phone", "Phone", "tel")}
          {text("email", "Email", "email")}
          {text("whatsapp", "WhatsApp link (https://wa.me/...)", "url")}
          <label className="flex flex-col gap-1.5 md:col-span-2">
            <span className="text-[15px] font-semibold">Footer description</span>
            <textarea rows={3} maxLength={600} value={s.footerDescription} onChange={(e) => setS({ ...s, footerDescription: e.target.value })} className={`${smallInput} py-2.5`} />
          </label>
        </div>
      </Card>
      <Card>
        <h2 className="mb-5 font-sans text-lg font-bold">Branding and SEO</h2>
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <ImageUpload label="Logo (optional, replaces the built-in logo)" value={s.logo} onChange={(url) => setS({ ...s, logo: url })} folder="misc" aspect="aspect-[2/1]" />
          </div>
          <div>
            <ImageUpload label="Default social share image (1200x630)" value={s.seo.ogImage} onChange={(url) => setS({ ...s, seo: { ...s.seo, ogImage: url } })} folder="misc" aspect="aspect-[1200/630]" />
          </div>
          <label className="flex flex-col gap-1.5">
            <span className="text-[15px] font-semibold">Default SEO title</span>
            <input maxLength={120} value={s.seo.defaultTitle} onChange={(e) => setS({ ...s, seo: { ...s.seo, defaultTitle: e.target.value } })} className={smallInput} />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-[15px] font-semibold">Default meta description</span>
            <textarea rows={2} maxLength={300} value={s.seo.defaultDescription} onChange={(e) => setS({ ...s, seo: { ...s.seo, defaultDescription: e.target.value } })} className={`${smallInput} py-2.5`} />
          </label>
        </div>
      </Card>
      <Card>
        <h2 className="mb-1 font-sans text-lg font-bold">Social links</h2>
        <p className="mb-5 text-sm text-muted">Only add real, active profiles. Nothing is shown when this list is empty.</p>
        <ul className="space-y-3">
          {s.socialLinks.map((l, i) => (
            <li key={i} className="grid gap-2 sm:grid-cols-[160px_1fr_auto]">
              <input aria-label="Label" placeholder="Facebook" value={l.label} onChange={(e) => setS({ ...s, socialLinks: s.socialLinks.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} className={smallInput} />
              <input aria-label="URL" placeholder="https://" type="url" value={l.url} onChange={(e) => setS({ ...s, socialLinks: s.socialLinks.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)) })} className={smallInput} />
              <button type="button" aria-label="Remove link" onClick={() => setS({ ...s, socialLinks: s.socialLinks.filter((_, j) => j !== i) })} className="inline-flex min-h-11 items-center justify-center rounded-xl border border-line px-3 text-brand hover:bg-blush">
                <Trash2 aria-hidden className="size-4" />
              </button>
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => setS({ ...s, socialLinks: [...s.socialLinks, { label: "", url: "" }] })} className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-line px-3 text-sm font-semibold hover:border-brand hover:text-brand">
          <Plus aria-hidden className="size-4" /> Add link
        </button>
      </Card>
      <div className="flex justify-end">
        <button type="submit" disabled={pending} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-gradient px-6 font-semibold text-white disabled:opacity-60">
          {pending ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <Save aria-hidden className="size-4" />} Save settings
        </button>
      </div>
    </form>
  );
}
