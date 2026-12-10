import Link from "next/link";
import { Phone, Mail, MessageCircle } from "lucide-react";
import { mainNav } from "@/config/site";
import Image from "next/image";
import { DEFAULT_LOGO } from "@/components/shared/Logo";
import type { PublicService, PublicSettings } from "@/lib/data";
import { CopyrightYear } from "./CopyrightYear";

export function Footer({ settings, services }: { settings: PublicSettings; services: PublicService[] }) {
  return (
    <footer className="relative bg-ink text-white/75">
      <div className="container-site grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.2fr_1.3fr] lg:py-20">
        <div>
          <Link href="/" className="inline-flex rounded-2xl bg-white px-4 py-2" aria-label="LEE Caring Hands For The Elderly, home">
            <Image src={settings.logo || DEFAULT_LOGO} alt="LEE Caring Hands For The Elderly" width={600} height={300} unoptimized={settings.logo.startsWith("/api/uploads/")} sizes="180px" className="h-20 w-auto" />
          </Link>
          <p className="mt-5 max-w-sm text-[16px] leading-relaxed">{settings.footerDescription}</p>
        </div>

        <nav aria-label="Footer quick links">
          <h2 className="font-sans text-lg font-bold text-white">Quick Links</h2>
          <ul className="mt-5 space-y-2.5">
            {mainNav.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="inline-flex min-h-9 items-center hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Care services">
          <h2 className="font-sans text-lg font-bold text-white">Care Services</h2>
          <ul className="mt-5 space-y-2.5">
            {services.slice(0, 6).map((s) => (
              <li key={s._id}>
                <Link href={`/services#${s.slug}`} className="inline-flex min-h-9 items-center hover:text-white">
                  {s.title}
                </Link>
              </li>
            ))}
            {services.length === 0 ? (
              <li>
                <Link href="/contact" className="hover:text-white">
                  Ask about available support
                </Link>
              </li>
            ) : null}
          </ul>
        </nav>

        <div>
          <h2 className="font-sans text-lg font-bold text-white">Contact Information</h2>
          <ul className="mt-5 space-y-4">
            <li>
              <a href={settings.phoneHref} className="group inline-flex items-center gap-3 hover:text-white">
                <span className="inline-flex size-10 items-center justify-center rounded-full bg-white/10 text-brand-bright group-hover:bg-brand group-hover:text-white">
                  <Phone aria-hidden className="size-[18px]" />
                </span>
                {settings.phone}
              </a>
            </li>
            <li>
              <a href={settings.emailHref} className="group inline-flex items-center gap-3 break-all hover:text-white">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-brand-bright group-hover:bg-brand group-hover:text-white">
                  <Mail aria-hidden className="size-[18px]" />
                </span>
                {settings.email}
              </a>
            </li>
            {settings.whatsapp ? (
              <li>
                <a href={settings.whatsapp} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-3 hover:text-white">
                  <span className="inline-flex size-10 items-center justify-center rounded-full bg-white/10 text-brand-bright group-hover:bg-brand group-hover:text-white">
                    <MessageCircle aria-hidden className="size-[18px]" />
                  </span>
                  Chat on WhatsApp
                </a>
              </li>
            ) : null}
          </ul>
          {settings.socialLinks.length > 0 ? (
            <ul className="mt-6 flex flex-wrap gap-3">
              {settings.socialLinks.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-white/20 px-3 py-1.5 text-sm hover:border-white hover:text-white">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-site flex flex-col gap-3 py-6 text-[14px] md:flex-row md:items-center md:justify-between">
          <p>
            &copy; <CopyrightYear /> {settings.businessName}. All rights reserved.
          </p>
          <p className="max-w-xl md:text-right">
            Privacy notice: information you send through this website is used only to respond to your inquiry. Please do not submit private medical
            information online.
          </p>
        </div>
      </div>
      <div aria-hidden className="h-1.5 bg-brand-gradient" />
    </footer>
  );
}
