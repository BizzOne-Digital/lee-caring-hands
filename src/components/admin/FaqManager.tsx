"use client";

import { useState } from "react";
import { Plus, Pencil, Trash2, ArrowUp, ArrowDown, Save, Loader2, X } from "lucide-react";
import { deleteFaq, reorderFaqs, saveFaq } from "@/actions/admin";
import { ActionButton, useAdminAction } from "./ActionButton";
import { Badge, Card, EmptyState, smallInput } from "./ui";

export type AdminFaq = { _id: string; question: string; answer: string; displayOrder: number; isPublished: boolean };

export function FaqManager({ faqs }: { faqs: AdminFaq[] }) {
  const [editing, setEditing] = useState<{ id: string | null; question: string; answer: string; isPublished: boolean } | null>(null);
  const { pending, run } = useAdminAction();
  const move = (i: number, dir: -1 | 1) => {
    const ids = faqs.map((f) => f._id);
    const j = i + dir;
    if (j < 0 || j >= ids.length) return Promise.resolve({ ok: true as const });
    [ids[i], ids[j]] = [ids[j], ids[i]];
    return reorderFaqs(ids);
  };

  return (
    <div className="space-y-6">
      {editing ? (
        <Card>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const order = editing.id ? faqs.find((f) => f._id === editing.id)?.displayOrder ?? 0 : faqs.length;
              run(() => saveFaq(editing.id, { question: editing.question, answer: editing.answer, isPublished: editing.isPublished, displayOrder: order }), {
                onSuccess: () => setEditing(null),
              });
            }}
            className="space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-sans text-xl font-bold">{editing.id ? "Edit FAQ" : "New FAQ"}</h2>
              <button type="button" aria-label="Close form" onClick={() => setEditing(null)} className="inline-flex size-10 items-center justify-center rounded-lg hover:bg-blush">
                <X aria-hidden className="size-5" />
              </button>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="text-[15px] font-semibold">Question *</span>
              <input required maxLength={250} value={editing.question} onChange={(e) => setEditing({ ...editing, question: e.target.value })} className={smallInput} />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-[15px] font-semibold">Answer *</span>
              <textarea required rows={4} maxLength={2000} value={editing.answer} onChange={(e) => setEditing({ ...editing, answer: e.target.value })} className={`${smallInput} py-2.5`} />
            </label>
            <label className="flex items-center gap-3">
              <input type="checkbox" checked={editing.isPublished} onChange={(e) => setEditing({ ...editing, isPublished: e.target.checked })} className="size-5 accent-brand" />
              <span className="text-[15px] font-semibold">Published</span>
            </label>
            <div className="flex justify-end">
              <button type="submit" disabled={pending} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-gradient px-5 font-semibold text-white disabled:opacity-60">
                {pending ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <Save aria-hidden className="size-4" />} Save FAQ
              </button>
            </div>
          </form>
        </Card>
      ) : (
        <button type="button" onClick={() => setEditing({ id: null, question: "", answer: "", isPublished: true })} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-gradient px-5 font-semibold text-white">
          <Plus aria-hidden className="size-5" /> Add FAQ
        </button>
      )}
      {faqs.length === 0 ? (
        <EmptyState title="No FAQs yet" text="Add one or run the seed script." />
      ) : (
        <ul className="space-y-3">
          {faqs.map((f, i) => (
            <li key={f._id} className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-card ring-1 ring-line sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-bold text-ink">{f.question}</p>
                  <Badge tone={f.isPublished ? "published" : "draft"}>{f.isPublished ? "Published" : "Hidden"}</Badge>
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-muted">{f.answer}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <ActionButton action={() => move(i, -1)} label="Move up">
                  <ArrowUp aria-hidden className="size-4" />
                </ActionButton>
                <ActionButton action={() => move(i, 1)} label="Move down">
                  <ArrowDown aria-hidden className="size-4" />
                </ActionButton>
                <button type="button" onClick={() => setEditing({ id: f._id, question: f.question, answer: f.answer, isPublished: f.isPublished })} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-sm font-semibold hover:border-brand hover:text-brand">
                  <Pencil aria-hidden className="size-4" /> Edit
                </button>
                <ActionButton action={deleteFaq.bind(null, f._id)} confirm="Delete this FAQ?" variant="danger" label="Delete FAQ">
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
