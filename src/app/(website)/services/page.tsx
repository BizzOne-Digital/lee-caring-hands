import type { Metadata } from "next";
import Link from "next/link";
import { Check, CalendarDays, MessageSquareText, Info } from "lucide-react";
import { PageBanner } from "@/components/shared/PageBanner";
import { SafeImage } from "@/components/shared/SafeImage";
import { ServiceIcon } from "@/components/shared/ServiceIcon";
import { CtaBanner } from "@/components/shared/CtaBanner";
import { Reveal } from "@/components/animations/Reveal";
import { buttonClasses, ButtonLink } from "@/components/ui/Button";
import { getPage, getPublishedServices } from "@/lib/data";
import { buildMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const p = await getPage("services");
  return buildMetadata({ title: p.seoTitle, description: p.seoDescription, path: "/services" });
}

export default async function ServicesPage() {
  const [{ content }, services] = await Promise.all([getPage("services"), getPublishedServices()]);
  return (
    <>
      <PageBanner title={content.bannerTitle} crumb="Services & Treatments" text={content.bannerText} image={content.bannerImage} />

      <section className="container-site pt-16 md:pt-20">
        <Reveal className="mx-auto flex max-w-3xl items-start gap-4 rounded-2xl border border-line bg-warm p-5 md:p-6">
          <Info aria-hidden className="mt-1 size-6 shrink-0 text-brand" />
          <p className="text-[16.5px]">{content.introText}</p>
        </Reveal>
      </section>

      <div className="py-12 md:py-16">
        {services.length === 0 ? (
          <section className="container-site py-10 text-center">
            <h2 className="text-section font-bold">Service details are being finalized</h2>
            <p className="mx-auto mt-4 max-w-xl text-lg">Please contact us to discuss how we may be able to support you or your loved one.</p>
            <ButtonLink href="/contact" arrow className="mt-8">
              Contact Us
            </ButtonLink>
          </section>
        ) : (
          services.map((s, i) => {
            const flip = i % 2 === 1;
            return (
              <section key={s._id} id={s.slug} aria-labelledby={`${s.slug}-heading`} className="scroll-mt-28 py-10 md:py-14">
                <div className="container-site grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
                  <Reveal direction={flip ? "right" : "left"} className={cn("relative", flip && "lg:order-last")}>
                    <div className="relative aspect-[4/3] overflow-hidden rounded-[32px] shadow-soft">
                      <SafeImage src={s.image} alt={`${s.title}: a caregiver supporting a senior`} fill sizes="(min-width: 1024px) 580px, 100vw" className="object-cover" />
                    </div>
                    <span className={cn("absolute -bottom-6 inline-flex size-20 items-center justify-center rounded-3xl bg-brand-gradient text-white shadow-brand", flip ? "-left-3 md:-left-6" : "-right-3 md:-right-6")}>
                      <ServiceIcon name={s.icon} className="size-10" />
                    </span>
                  </Reveal>
                  <Reveal direction={flip ? "left" : "right"}>
                    <p className="text-[15px] font-bold uppercase tracking-[0.14em] text-brand">0{i + 1}</p>
                    <h2 id={`${s.slug}-heading`} className="text-section mt-2 font-bold">
                      {s.title}
                    </h2>
                    <p className="mt-4 text-[17px] md:text-lg">{s.description}</p>
                    {s.features.length > 0 ? (
                      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                        {s.features.map((f) => (
                          <li key={f} className="flex items-start gap-3 text-[16px] font-medium text-ink">
                            <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-blush text-brand">
                              <Check aria-hidden className="size-4" strokeWidth={3} />
                            </span>
                            {f}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                      <Link href={`/book-appointment?service=${encodeURIComponent(s.slug)}`} className={buttonClasses("primary", "md")}>
                        <CalendarDays aria-hidden className="size-5" />
                        Book Appointment
                      </Link>
                      <Link href={`/contact?subject=${encodeURIComponent(`Information about ${s.title}`)}`} className={buttonClasses("outline", "md")}>
                        <MessageSquareText aria-hidden className="size-5" />
                        Request Information
                      </Link>
                    </div>
                  </Reveal>
                </div>
              </section>
            );
          })
        )}
      </div>

      <CtaBanner />
    </>
  );
}
