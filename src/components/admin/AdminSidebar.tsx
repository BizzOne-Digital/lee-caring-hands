"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LayoutDashboard, FileText, HeartHandshake, CalendarDays, Mail, Images, CircleHelp, Settings, LogOut, Menu, X, ExternalLink } from "lucide-react";
import { LogoMark } from "@/components/shared/LogoMark";
import { logoutAction } from "@/actions/auth";
import { cn } from "@/lib/utils";

const items = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/pages", label: "Page Content", icon: FileText },
  { href: "/admin/services", label: "Services", icon: HeartHandshake },
  { href: "/admin/appointments", label: "Appointments", icon: CalendarDays },
  { href: "/admin/messages", label: "Messages", icon: Mail },
  { href: "/admin/media", label: "Media", icon: Images },
  { href: "/admin/faqs", label: "FAQs", icon: CircleHelp },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminSidebar({ name, email }: { name: string; email: string }) {
  const pathname = usePathname();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const setOpen = (v: boolean | ((p: boolean) => boolean)) => setOpenOn((typeof v === "function" ? v(open) : v) ? pathname : null);
  const active = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  const nav = (
    <nav aria-label="Admin" className="flex h-full flex-col">
      <Link href="/admin" className="flex items-center gap-2.5 px-2">
        <LogoMark className="h-10 w-auto" />
        <span className="leading-tight">
          <span className="block font-serif text-xl font-extrabold text-brand">LEE</span>
          <span className="block text-xs font-semibold text-muted">Admin Dashboard</span>
        </span>
      </Link>
      <ul className="mt-8 flex-1 space-y-1">
        {items.map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={active(href) ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px] font-semibold transition",
                active(href) ? "bg-brand-gradient text-white shadow-brand" : "text-body hover:bg-blush hover:text-brand"
              )}
            >
              <Icon aria-hidden className="size-5" />
              {label}
            </Link>
          </li>
        ))}
      </ul>
      <div className="space-y-2 border-t border-line pt-4">
        <a href="/" target="_blank" rel="noopener noreferrer" className="flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-body hover:text-brand">
          <ExternalLink aria-hidden className="size-4" /> View website
        </a>
        <div className="px-3 text-sm">
          <p className="font-semibold text-ink">{name}</p>
          <p className="truncate text-muted">{email}</p>
        </div>
        <form action={logoutAction}>
          <button type="submit" className="flex min-h-10 w-full items-center gap-2 rounded-lg px-3 text-sm font-semibold text-brand hover:bg-blush">
            <LogOut aria-hidden className="size-4" /> Sign out
          </button>
        </form>
      </div>
    </nav>
  );

  return (
    <>
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-white px-4 py-3 lg:hidden">
        <Link href="/admin" className="flex items-center gap-2 font-serif text-lg font-extrabold text-brand">
          <LogoMark className="h-8 w-auto" /> LEE Admin
        </Link>
        <button type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((v) => !v)} className="inline-flex size-11 items-center justify-center rounded-xl hover:bg-blush">
          {open ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>
      </div>
      {open ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 overflow-y-auto bg-white p-5 shadow-soft">{nav}</div>
        </div>
      ) : null}
      <aside className="sticky top-0 hidden h-dvh w-72 shrink-0 overflow-y-auto border-r border-line bg-white p-5 lg:block">{nav}</aside>
    </>
  );
}
