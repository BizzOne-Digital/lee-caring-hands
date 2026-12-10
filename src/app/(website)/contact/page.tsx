import type { Metadata } from "next";
import { Suspense } from "react";
import { Phone, Mail, MessageCircle } from "lucide-react";
import { PageBanner } from "@/components/shared/PageBanner";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Stagger, StaggerItem, Reveal } from "@/components/animations/Reveal";
import { ContactForm } from "@/components/contact/ContactForm";
import { FormSkeleton } from "@/components/shared/Skeletons";
import { CtaBanner } from "@/components/shared/CtaBanner";
import { getPage, getSettings } from "@/lib/data";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const p = await getPage("contact");
  return buildMetadata({ title: p.seoTitle, description: p.seoDescription, path: "/contact" });
}

export default async function ContactPage() {
  const [{ content }, settings] = await Promise.all([getPage("contact"), getSettings()]);
  const cards = [
    { icon: Phone, title: "Phone", value: settings.phone, href: settings.phoneHref, cta: "Call now" },
    { icon: Mail, title: "Email", value: settings.email, href: settings.emailHref, cta: "Send an email" },
    ...(settings.whatsapp ? [{ icon: MessageCircle, title: "WhatsApp", value: "Chat with Us", href: settings.whatsapp, cta: "Open WhatsApp" }] : []),
  ];
  return (
    <>
      <PageBanner title={content.bannerTitle} crumb="Contact" text={content.bannerText} image={content.bannerImage} />
      <section className="container-site relative z-10 -mt-8 md:-mt-12">
        <Stagger as="ul" className="grid gap-5 md:grid-cols-3">
          {cards.map(({ icon: Icon, title, value, href, cta }) => (
            <StaggerItem as="li" key={title}>
              <a
                href={href}
                {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="group flex h-full items-center gap-4 rounded-3xl bg-white p-6 shadow-soft ring-1 ring-line transition hover:-translate-y-1"
              >
                <span className="inline-flex size-14 shrink-0 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-brand">
                  <Icon aria-hidden className="size-7" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold uppercase tracking-wider text-muted">{title}</span>
                  <span className="block break-words font-sans text-lg font-bold text-ink">{value}</span>
                  <span className="text-[15px] font-semibold text-brand">{cta}</span>
                </span>
              </a>
            </StaggerItem>
          ))}
        </Stagger>
      </section>
      <section aria-labelledby="contact-form-heading" className="py-16 md:py-24">
        <div className="container-site grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <SectionHeading label="Send a Message" title="Have a Question?" highlight="Let's Talk" text="Whether you are exploring options for yourself or a loved one, we are glad to answer your questions. Send us a message and our team will get back to you." />
          </div>
          <Reveal direction="right" className="rounded-[28px] bg-white p-6 shadow-soft ring-1 ring-line sm:p-8 md:p-10">
            <h2 id="contact-form-heading" className="sr-only">
              Contact form
            </h2>
            <Suspense fallback={<FormSkeleton />}>
              <ContactForm />
            </Suspense>
          </Reveal>
        </div>
      </section>
      <CtaBanner />
    </>
  );
}
