import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CalendarDays, Clock, CheckCircle2, Mail, HeartHandshake, AlertTriangle } from "lucide-react";
import { requireAdminPage } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { isEmailConfigured } from "@/lib/email";
import { Appointment } from "@/models/Appointment";
import { ContactMessage } from "@/models/ContactMessage";
import { Service } from "@/models/Service";
import { AdminHeader, Badge, Card } from "@/components/admin/ui";
import { TableSkeleton } from "@/components/shared/Skeletons";

export const metadata: Metadata = { title: "Overview" };

export default function OverviewPage() {
  return (
    <Suspense fallback={<TableSkeleton />}>
      <Overview />
    </Suspense>
  );
}

async function Overview() {
  const admin = await requireAdminPage();
  await connectDB();
  const [total, pending, confirmed, unread, published, recentAppts, recentMsgs] = await Promise.all([
    Appointment.countDocuments(),
    Appointment.countDocuments({ status: "pending" }),
    Appointment.countDocuments({ status: "confirmed" }),
    ContactMessage.countDocuments({ isRead: false, isArchived: false }),
    Service.countDocuments({ isPublished: true }),
    Appointment.find().sort({ createdAt: -1 }).limit(5).select("fullName serviceTitle status createdAt").lean(),
    ContactMessage.find().sort({ createdAt: -1 }).limit(5).select("fullName subject isRead createdAt").lean(),
  ]);
  const stats = [
    { label: "Total Appointment Requests", value: total, icon: CalendarDays, href: "/admin/appointments" },
    { label: "Pending Appointments", value: pending, icon: Clock, href: "/admin/appointments?status=pending", warn: pending > 0 },
    { label: "Confirmed Appointments", value: confirmed, icon: CheckCircle2, href: "/admin/appointments?status=confirmed" },
    { label: "Unread Messages", value: unread, icon: Mail, href: "/admin/messages?view=unread", warn: unread > 0 },
    { label: "Published Services", value: published, icon: HeartHandshake, href: "/admin/services" },
  ];
  const activity = [
    ...recentAppts.map((a) => ({ id: String(a._id), at: a.createdAt as Date, text: `Appointment request from ${a.fullName}`, sub: a.serviceTitle, tone: a.status, href: "/admin/appointments" })),
    ...recentMsgs.map((m) => ({ id: String(m._id), at: m.createdAt as Date, text: `Message from ${m.fullName}`, sub: m.subject, tone: m.isRead ? "completed" : "unread", href: "/admin/messages" })),
  ]
    .sort((a, b) => +new Date(b.at) - +new Date(a.at))
    .slice(0, 8);

  return (
    <>
      <AdminHeader title={`Welcome, ${admin.name.split(" ")[0]}`} description="Live figures from the database." />
      {!isEmailConfigured() ? (
        <p className="mb-6 flex items-start gap-2 rounded-xl bg-amber-50 p-4 text-[15px] text-amber-900 ring-1 ring-amber-200">
          <AlertTriangle aria-hidden className="mt-0.5 size-5 shrink-0" />
          Email notifications are not configured. New requests still appear here; check this dashboard regularly.
        </p>
      ) : null}
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map(({ label, value, icon: Icon, href, warn }) => (
          <li key={label}>
            <Link href={href} className="block h-full rounded-2xl bg-white p-5 shadow-card ring-1 ring-line transition hover:-translate-y-0.5 hover:ring-brand/40">
              <span className={`inline-flex size-11 items-center justify-center rounded-xl ${warn ? "bg-brand-gradient text-white" : "bg-blush text-brand"}`}>
                <Icon aria-hidden className="size-5" />
              </span>
              <p className="mt-4 font-sans text-3xl font-bold text-ink">{value}</p>
              <p className="text-sm font-medium text-muted">{label}</p>
            </Link>
          </li>
        ))}
      </ul>
      <Card className="mt-8">
        <h2 className="font-sans text-xl font-bold">Recent Activity</h2>
        {activity.length === 0 ? (
          <p className="mt-4 text-muted">No submissions yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-line">
            {activity.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <Link href={a.href} className="min-w-0 hover:text-brand">
                  <p className="font-semibold text-ink">{a.text}</p>
                  <p className="truncate text-sm text-muted">{a.sub}</p>
                </Link>
                <div className="flex items-center gap-3 text-sm text-muted">
                  <Badge tone={a.tone}>{a.tone}</Badge>
                  <time dateTime={new Date(a.at).toISOString()}>{new Date(a.at).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}</time>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
