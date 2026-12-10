"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, Phone } from "lucide-react";
import { mainNav } from "@/config/site";
import { Logo } from "@/components/shared/Logo";
import { buttonClasses } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export function Header({ phone, phoneHref, logoUrl }: { phone: string; phoneHref: string; logoUrl?: string }) {
  const pathname = usePathname();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const setOpen = (v: boolean | ((p: boolean) => boolean)) =>
    setOpenOn((typeof v === "function" ? v(open) : v) ? pathname : null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // The menu closes automatically after navigation (state is tied to the path) and on Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenOn(null);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header
      className={cn(
        "sticky top-0 z-50 bg-white/95 backdrop-blur-md transition-shadow duration-300",
        scrolled ? "shadow-[0_8px_30px_-12px_rgba(16,16,16,0.18)]" : "shadow-none"
      )}
    >
      <div className="container-site flex h-[76px] items-center justify-between gap-4 md:h-[88px]">
        <Logo logoUrl={logoUrl} />

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-0.5 xl:gap-2">
            {mainNav.map((item) => {
              const active = isActive(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative inline-flex min-h-11 items-center whitespace-nowrap px-2.5 text-[15px] font-semibold transition-colors xl:px-3 xl:text-base",
                      active ? "text-brand" : "text-ink hover:text-brand"
                    )}
                  >
                    {item.label}
                    <span
                      aria-hidden
                      className={cn(
                        "absolute inset-x-3 bottom-1.5 h-[3px] origin-left rounded-full bg-brand transition-transform duration-300",
                        active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                      )}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/book-appointment" className={cn(buttonClasses("primary", "md"), "hidden whitespace-nowrap sm:inline-flex lg:hidden xl:inline-flex")}>
            <CalendarDays aria-hidden className="size-5" />
            Book Appointment
          </Link>
          <button
            type="button"
            className="relative inline-flex size-12 items-center justify-center rounded-xl text-ink hover:bg-blush lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span aria-hidden className="relative block h-4 w-6">
              <span className={cn("absolute left-0 top-0 h-0.5 w-6 rounded bg-current transition-transform duration-300", open && "translate-y-[7px] rotate-45")} />
              <span className={cn("absolute left-0 top-[7px] h-0.5 w-6 rounded bg-current transition-opacity duration-200", open && "opacity-0")} />
              <span className={cn("absolute left-0 top-[14px] h-0.5 w-6 rounded bg-current transition-transform duration-300", open && "-translate-y-[7px] -rotate-45")} />
            </span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.nav
            id="mobile-menu"
            aria-label="Mobile"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="absolute inset-x-0 top-full h-[calc(100dvh-76px)] overflow-y-auto border-t border-line bg-white lg:hidden"
          >
            <ul className="container-site flex flex-col gap-1 py-6">
              {mainNav.map((item, i) => (
                <motion.li key={item.href} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={cn(
                      "flex min-h-14 items-center rounded-xl px-4 font-serif text-xl font-semibold",
                      isActive(item.href) ? "bg-blush text-brand" : "text-ink hover:bg-warm"
                    )}
                  >
                    {item.label}
                  </Link>
                </motion.li>
              ))}
              <li className="mt-4 grid gap-3">
                <Link href="/book-appointment" onClick={() => setOpen(false)} className={buttonClasses("primary", "lg", "w-full")}>
                  <CalendarDays aria-hidden className="size-5" />
                  Book Appointment
                </Link>
                <a href={phoneHref} className={buttonClasses("outline", "lg", "w-full")}>
                  <Phone aria-hidden className="size-5 text-brand" />
                  {phone}
                </a>
              </li>
            </ul>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
