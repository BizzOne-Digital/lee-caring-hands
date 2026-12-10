import { CalendarDays } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/animations/Reveal";
import { getPage } from "@/lib/data";

export async function CtaBanner() {
  const { content } = await getPage("global");
  return (
    <section aria-labelledby="cta-heading" className="container-site py-16 md:py-20">
      <Reveal>
        <div className="relative isolate overflow-hidden rounded-[28px] bg-brand-gradient px-6 py-10 text-white shadow-brand sm:px-10 md:px-14 md:py-12">
          <svg aria-hidden className="absolute inset-0 -z-10 h-full w-full opacity-25" viewBox="0 0 1200 300" preserveAspectRatio="none">
            <path d="M0 220C200 160 380 300 620 230C860 160 980 60 1200 120V300H0Z" fill="#fff" opacity="0.25" />
            <path d="M0 80C240 20 420 140 640 90C860 40 1000 -20 1200 30V0H0Z" fill="#000" opacity="0.18" />
            <circle cx="1100" cy="260" r="120" fill="none" stroke="#fff" strokeWidth="2" opacity="0.4" />
          </svg>
          <div className="flex flex-col items-start gap-7 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-5">
              <span className="inline-flex size-16 shrink-0 items-center justify-center rounded-2xl border-2 border-white/60 md:size-20">
                <CalendarDays aria-hidden className="size-9 md:size-11" strokeWidth={1.6} />
              </span>
              <h2 id="cta-heading" className="font-sans text-[1.7rem] font-bold leading-tight text-white md:text-4xl">
                {content.ctaTitle}
              </h2>
            </div>
            <p className="max-w-md text-[17px] text-white/90 lg:border-l lg:border-white/40 lg:pl-8">{content.ctaText}</p>
            <ButtonLink href="/book-appointment" variant="white" size="lg" arrow className="shrink-0">
              {content.ctaButton}
            </ButtonLink>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
