import type { Metadata } from "next";
import { Suspense } from "react";
import { Search, Trash2, Phone, Mail } from "lucide-react";
import type { QueryFilter } from "mongoose";
import { requireAdminPage } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Appointment, type AppointmentDoc } from "@/models/Appointment";
import { appointmentStatuses, type AppointmentStatus } from "@/config/site";
import { escapeRegex } from "@/lib/utils";
import { AdminHeader, Badge, EmptyState, Pagination, buildQuery, smallInput } from "@/components/admin/ui";
import { StatusSelect } from "@/components/admin/StatusSelect";
import { ActionButton } from "@/components/admin/ActionButton";
import { deleteAppointment } from "@/actions/admin";
import { TableSkeleton } from "@/components/shared/Skeletons";

export const metadata: Metadata = { title: "Appointments" };
const PER_PAGE = 15;
type SP = Promise<Record<string, string | string[] | undefined>>;

export default function AppointmentsPage({ searchParams }: { searchParams: SP }) {
  return (
    <Suspense fallback={<TableSkeleton />}>
      <Appointments searchParams={searchParams} />
    </Suspense>
  );
}

async function Appointments({ searchParams }: { searchParams: SP }) {
  await requireAdminPage();
  const sp = await searchParams;
  const str = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string).slice(0, 100) : "");
  const q = str("q");
  const status = (appointmentStatuses as readonly string[]).includes(str("status")) ? str("status") : "";
  const from = /^\d{4}-\d{2}-\d{2}$/.test(str("from")) ? str("from") : "";
  const to = /^\d{4}-\d{2}-\d{2}$/.test(str("to")) ? str("to") : "";
  const page = Math.max(1, Number.parseInt(str("page") || "1", 10) || 1);

  const filter: QueryFilter<AppointmentDoc> = {};
  if (status) filter.status = status as AppointmentStatus;
  if (from || to) filter.preferredDate = { ...(from && { $gte: from }), ...(to && { $lte: to }) };
  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ fullName: rx }, { email: rx }, { phone: rx }];
  }

  await connectDB();
  const [total, rows] = await Promise.all([
    Appointment.countDocuments(filter),
    Appointment.find(filter).sort({ createdAt: -1 }).skip((page - 1) * PER_PAGE).limit(PER_PAGE).lean(),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));
  const params = { q, status, from, to };

  return (
    <>
      <AdminHeader title="Appointment Requests" description={`${total} request${total === 1 ? "" : "s"} found. Requests are not confirmed until your team contacts the family.`} />
      <form method="get" className="mb-6 grid gap-3 rounded-2xl bg-white p-4 shadow-card ring-1 ring-line md:grid-cols-[1fr_auto_auto_auto_auto]">
        <label className="relative">
          <span className="sr-only">Search by name, email or phone</span>
          <Search aria-hidden className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input name="q" defaultValue={q} placeholder="Search name, email or phone" className={`${smallInput} w-full pl-9`} />
        </label>
        <label>
          <span className="sr-only">Status</span>
          <select name="status" defaultValue={status} className={`${smallInput} w-full capitalize`}>
            <option value="">All statuses</option>
            {appointmentStatuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm text-muted">
          From <input type="date" name="from" defaultValue={from} className={smallInput} />
        </label>
        <label className="flex items-center gap-2 text-sm text-muted">
          To <input type="date" name="to" defaultValue={to} className={smallInput} />
        </label>
        <button className="min-h-11 rounded-xl bg-brand-gradient px-5 text-[15px] font-semibold text-white">Filter</button>
      </form>

      {rows.length === 0 ? (
        <EmptyState title="No appointment requests found" text="Try changing the filters." />
      ) : (
        <ul className="space-y-3">
          {rows.map((a) => {
            const id = String(a._id);
            return (
              <li key={id} className="rounded-2xl bg-white shadow-card ring-1 ring-line">
                <details className="group">
                  <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-6 gap-y-2 p-4 sm:p-5">
                    <div className="min-w-48 flex-1">
                      <p className="font-bold text-ink">{a.fullName}</p>
                      <p className="text-sm text-muted">{a.serviceTitle}</p>
                    </div>
                    <div className="text-sm">
                      <p className="font-semibold text-ink">{a.preferredDate}</p>
                      <p className="text-muted">{a.preferredTime}</p>
                    </div>
                    <Badge tone={a.status}>{a.status}</Badge>
                    <span className="text-sm font-semibold text-brand group-open:hidden">View details</span>
                    <span className="hidden text-sm font-semibold text-brand group-open:inline">Hide details</span>
                  </summary>
                  <div className="grid gap-4 border-t border-line p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-4">
                    <div>
                      <p className="text-xs font-bold uppercase text-muted">Contact</p>
                      <a href={`tel:${a.phone.replace(/[^\d+]/g, "")}`} className="mt-1 flex items-center gap-1.5 text-[15px] hover:text-brand">
                        <Phone aria-hidden className="size-4" /> {a.phone}
                      </a>
                      <a href={`mailto:${a.email}`} className="flex items-center gap-1.5 break-all text-[15px] hover:text-brand">
                        <Mail aria-hidden className="size-4 shrink-0" /> {a.email}
                      </a>
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase text-muted">Relationship</p>
                      <p className="mt-1 text-[15px]">{a.relationship || "Not provided"}</p>
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase text-muted">Received</p>
                      <p className="mt-1 text-[15px]">{new Date(a.createdAt as Date).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}</p>
                      <p className="text-sm text-muted">Consent: {a.consent ? "Yes" : "No"}</p>
                    </div>
                    <div className="flex flex-wrap items-end gap-2 lg:justify-end">
                      <StatusSelect id={id} status={a.status} />
                      <ActionButton action={deleteAppointment.bind(null, id)} confirm={`Delete the request from ${a.fullName}? This cannot be undone.`} variant="danger" label="Delete request">
                        <Trash2 aria-hidden className="size-4" /> Delete
                      </ActionButton>
                    </div>
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      )}
      <Pagination page={page} totalPages={totalPages} makeHref={(p) => buildQuery("/admin/appointments", { ...params, page: p })} />
    </>
  );
}
