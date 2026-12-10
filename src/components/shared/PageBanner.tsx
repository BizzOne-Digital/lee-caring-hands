import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SafeImage } from "@/components/shared/SafeImage";
import { Reveal } from "@/components/animations/Reveal";

export function PageBanner({ title, text, image, crumb }: { title: string; text?: string; image: string; crumb: string }) {
  return (
    <section className="relative isolate flex min-h-[340px] items-center overflow-hidden md:min-h-[420px]">
      <SafeImage src={image} alt="" fill priority sizes="100vw" className="-z-20 object-cover" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/90 via-ink/70 to-ink/30" />
      <div aria-hidden className="absolute -bottom-px left-0 right-0 -z-10">
        <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="block h-12 w-full md:h-16">
          <path d="M0 50C320 90 640 0 960 30C1180 52 1320 70 1440 40V80H0Z" fill="#fff" />
          <path d="M0 46C320 86 640 -4 960 26C1180 48 1320 66 1440 36" fill="none" stroke="#D90416" strokeWidth="4" />
        </svg>
      </div>
      <div className="container-site py-16">
        <Reveal direction="left">
          <nav aria-label="Breadcrumb">
            <ol className="flex items-center gap-1.5 text-[15px] font-medium text-white/85">
              <li>
                <Link href="/" className="hover:text-white">
                  Home
                </Link>
              </li>
              <li aria-hidden>
                <ChevronRight className="size-4 text-brand-bright" />
              </li>
              <li aria-current="page" className="text-white">
                {crumb}
              </li>
            </ol>
          </nav>
          <h1 className="text-hero mt-4 font-bold text-white">{title}</h1>
          <span aria-hidden className="mt-4 block h-1 w-20 rounded-full bg-brand-bright" />
          {text ? <p className="mt-5 max-w-xl text-lg text-white/90">{text}</p> : null}
        </Reveal>
      </div>
    </section>
  );
}
