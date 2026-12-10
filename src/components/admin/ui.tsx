import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function AdminHeader({ title, description, children }: { title: string; description?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-sans text-3xl font-bold text-ink">{title}</h1>
        {description ? <p className="mt-1 text-[15px] text-muted">{description}</p> : null}
      </div>
      {children}
    </div>
  );
}

export function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("rounded-2xl bg-white p-5 shadow-card ring-1 ring-line sm:p-6", className)}>{children}</div>;
}

const statusColors: Record<string, string> = {
  pending: "bg-amber-50 text-amber-800 ring-amber-200",
  contacted: "bg-sky-50 text-sky-800 ring-sky-200",
  confirmed: "bg-green-50 text-green-800 ring-green-200",
  completed: "bg-neutral-100 text-neutral-700 ring-neutral-200",
  cancelled: "bg-blush text-brand-deep ring-brand/20",
  published: "bg-green-50 text-green-800 ring-green-200",
  draft: "bg-neutral-100 text-neutral-700 ring-neutral-200",
  unread: "bg-blush text-brand-deep ring-brand/20",
};

export function Badge({ tone, children }: { tone: string; children: React.ReactNode }) {
  return <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ring-1", statusColors[tone] ?? statusColors.draft)}>{children}</span>;
}

export function EmptyState({ title, text }: { title: string; text?: string }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-line bg-white px-6 py-14 text-center">
      <p className="font-sans text-lg font-bold text-ink">{title}</p>
      {text ? <p className="mt-1 text-[15px] text-muted">{text}</p> : null}
    </div>
  );
}

export function Pagination({ page, totalPages, makeHref }: { page: number; totalPages: number; makeHref: (p: number) => string }) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Pagination" className="mt-6 flex items-center justify-between gap-3 text-sm">
      <span className="text-muted">
        Page {page} of {totalPages}
      </span>
      <div className="flex gap-2">
        {page > 1 ? (
          <Link href={makeHref(page - 1)} className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-line bg-white px-3 font-semibold hover:border-brand hover:text-brand">
            <ChevronLeft aria-hidden className="size-4" /> Previous
          </Link>
        ) : null}
        {page < totalPages ? (
          <Link href={makeHref(page + 1)} className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-line bg-white px-3 font-semibold hover:border-brand hover:text-brand">
            Next <ChevronRight aria-hidden className="size-4" />
          </Link>
        ) : null}
      </div>
    </nav>
  );
}

export const smallInput =
  "min-h-11 rounded-xl border border-line bg-white px-3 text-[15px] text-ink focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15";

export function buildQuery(base: string, params: Record<string, string | number | undefined>) {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "" && v !== null) q.set(k, String(v));
  const s = q.toString();
  return s ? `${base}?${s}` : base;
}
