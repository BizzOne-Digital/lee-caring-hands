import { MapPin, Phone, Mail } from "lucide-react";
import { siteConfig } from "@/config/site";
import type { PublicSettings } from "@/lib/data";

export function TopBar({ settings }: { settings: PublicSettings }) {
  return (
    <div className="bg-ink text-[14px] text-white/90">
      <div className="container-site flex min-h-10 items-center justify-between gap-4 py-1.5">
        <p className="hidden items-center gap-2 md:flex">
          <MapPin aria-hidden className="size-4 text-brand-bright" />
          {siteConfig.tagline}
        </p>
        <div className="flex w-full items-center justify-center gap-4 md:w-auto md:justify-end">
          <a href={settings.phoneHref} className="inline-flex min-h-8 items-center gap-2 font-medium hover:text-white">
            <Phone aria-hidden className="size-4 text-brand-bright" />
            {settings.phone}
          </a>
          <span aria-hidden className="h-4 w-px bg-white/30" />
          <a href={settings.emailHref} className="inline-flex min-h-8 items-center gap-2 font-medium hover:text-white">
            <Mail aria-hidden className="size-4 text-brand-bright" />
            <span className="max-[380px]:sr-only">{settings.email}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
