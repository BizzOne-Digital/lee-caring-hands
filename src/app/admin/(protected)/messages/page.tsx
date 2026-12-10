import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Search, Trash2, Archive, ArchiveRestore, MailOpen, Mail, Reply } from "lucide-react";
import type { QueryFilter } from "mongoose";
import { requireAdminPage } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { ContactMessage, type ContactMessageDoc } from "@/models/ContactMessage";
import { escapeRegex, cn } from "@/lib/utils";
import { AdminHeader, Badge, EmptyState, Pagination, buildQuery, smallInput } from "@/components/admin/ui";
import { ActionButton } from "@/components/admin/ActionButton";
import { MarkReadOnOpen } from "@/components/admin/MarkReadOnOpen";
import { deleteMessage, updateMessage } from "@/actions/admin";
import { TableSkeleton } from "@/components/shared/Skeletons";

export const metadata: Metadata = { title: "Messages" };
const PER_PAGE = 15;
const views = ["inbox", "unread", "archived"] as const;
type SP = Promise<Record<string, string | string[] | undefined>>;

export default function MessagesPage({ searchParams }: { searchParams: SP }) {
  return (
    <Suspense fallback={<TableSkeleton />}>
      <Messages searchParams={searchParams} />
    </Suspense>
  );
}

async function Messages({ searchParams }: { searchParams: SP }) {
  await requireAdminPage();
  const sp = await searchParams;
  const str = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string).slice(0, 100) : "");
  const q = str("q");
  const view = (views as readonly string[]).includes(str("view")) ? str("view") : "inbox";
  const page = Math.max(1, Number.parseInt(str("page") || "1", 10) || 1);

  const filter: QueryFilter<ContactMessageDoc> = { isArchived: view === "archived" };
  if (view === "unread") filter.isRead = false;
  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ fullName: rx }, { email: rx }, { subject: rx }, { message: rx }];
  }
  await connectDB();
  const [total, rows] = await Promise.all([
    ContactMessage.countDocuments(filter),
    ContactMessage.find(filter).sort({ createdAt: -1 }).skip((page - 1) * PER_PAGE).limit(PER_PAGE).lean(),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));

  return (
    <>
      <AdminHeader title="Contact Messages" description={`${total} message${total === 1 ? "" : "s"}`} />
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <nav aria-label="Message views" className="flex gap-2">
          {views.map((v) => (
            <Link
              key={v}
              href={buildQuery("/admin/messages", { view: v, q })}
              aria-current={view === v ? "page" : undefined}
              className={cn("inline-flex min-h-10 items-center rounded-lg px-4 text-sm font-semibold capitalize", view === v ? "bg-brand-gradient text-white" : "bg-white text-ink ring-1 ring-line hover:text-brand")}
            >
              {v}
            </Link>
          ))}
        </nav>
        <form method="get" className="flex gap-2">
          <input type="hidden" name="view" value={view} />
          <label className="relative flex-1">
            <span className="sr-only">Search messages</span>
            <Search aria-hidden className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input name="q" defaultValue={q} placeholder="Search messages" className={`${smallInput} w-full pl-9 md:w-72`} />
          </label>
          <button className="min-h-11 rounded-xl bg-ink px-4 text-sm font-semibold text-white">Search</button>
        </form>
      </div>

      {rows.length === 0 ? (
        <EmptyState title="No messages here" />
      ) : (
        <ul className="space-y-3">
          {rows.map((m) => {
            const id = String(m._id);
            return (
              <li key={id} className={cn("rounded-2xl bg-white shadow-card ring-1", m.isRead ? "ring-line" : "ring-brand/40")}>
                <details className="group">
                  <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-6 gap-y-1 p-4 sm:p-5">
                    <MarkReadOnOpen id={id} isRead={m.isRead} />
                    <div className="min-w-48 flex-1">
                      <p className={cn("text-ink", m.isRead ? "font-semibold" : "font-bold")}>{m.subject}</p>
                      <p className="text-sm text-muted">
                        {m.fullName} &middot; {m.email}
                      </p>
                    </div>
                    {!m.isRead ? <Badge tone="unread">Unread</Badge> : null}
                    <time className="text-sm text-muted" dateTime={new Date(m.createdAt as Date).toISOString()}>
                      {new Date(m.createdAt as Date).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}
                    </time>
                  </summary>
                  <div className="border-t border-line p-4 sm:p-5">
                    <p className="whitespace-pre-wrap text-[15.5px] text-ink">{m.message}</p>
                    {m.phone ? <p className="mt-3 text-sm text-muted">Phone: {m.phone}</p> : null}
                    <div className="mt-5 flex flex-wrap gap-2">
                      <a
                        href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`}
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-brand-gradient px-3 text-sm font-semibold text-white"
                      >
                        <Reply aria-hidden className="size-4" /> Reply by email
                      </a>
                      <ActionButton action={updateMessage.bind(null, id, { isRead: !m.isRead })}>
                        {m.isRead ? <Mail aria-hidden className="size-4" /> : <MailOpen aria-hidden className="size-4" />}
                        {m.isRead ? "Mark unread" : "Mark read"}
                      </ActionButton>
                      <ActionButton action={updateMessage.bind(null, id, { isArchived: !m.isArchived })}>
                        {m.isArchived ? <ArchiveRestore aria-hidden className="size-4" /> : <Archive aria-hidden className="size-4" />}
                        {m.isArchived ? "Restore" : "Archive"}
                      </ActionButton>
                      <ActionButton action={deleteMessage.bind(null, id)} confirm="Delete this message permanently?" variant="danger">
                        <Trash2 aria-hidden className="size-4" /> Delete
                      </ActionButton>
                    </div>
                    <p className="mt-3 text-xs text-muted">Reply by email opens your own email app. Nothing is sent from the website.</p>
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      )}
      <Pagination page={page} totalPages={totalPages} makeHref={(p) => buildQuery("/admin/messages", { view, q, page: p })} />
    </>
  );
}
