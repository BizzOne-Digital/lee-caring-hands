import type { Metadata } from "next";
import { Suspense } from "react";
import { Phone, Mail, Clock3 } from "lucide-react";
import { SafeImage } from "@/components/shared/SafeImage";
import { SectionLabel } from "@/components/shared/SectionHeading";
import { Reveal } from "@/components/animations/Reveal";
import { AppointmentForm } from "@/components/appointment/AppointmentForm";
import { FormSkeleton } from "@/components/shared/Skeletons";
import { getPage, getPublishedServices, getSettings } from "@/lib/data";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const p = await getPage("book-appointment");
  return buildMetadata({ title: p.seoTitle, description: p.seoDescription, path: "/book-appointment" });
}

export default async function BookAppointmentPage() {
  const [{ content }, services, settings] = await Promise.all([getPage("book-appointment"), getPublishedServices(), getSettings()]);
  const options = services.map(({ _id, title, slug }) => ({ _id, title, slug }));
  return (
    <section className="relative overflow-hidden bg-warm py-14 md:py-20">
      <div aria-hidden className="absolute -left-32 top-20 size-80 rounded-full bg-blush blur-2xl" />
      <div aria-hidden className="absolute -right-24 bottom-10 size-72 rounded-full bg-brand/10 blur-2xl" />
      <div className="container-site relative grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
        <Reveal direction="left" className="lg:sticky lg:top-28 lg:self-start">
          <SectionLabel>Book Appointment</SectionLabel>
          <h1 className="text-section mt-3 font-bold">{content.title}</h1>
          <p className="mt-4 text-[17px] md:text-lg">{content.text}</p>
          <div className="relative mt-8 hidden aspect-[4/3] overflow-hidden rounded-[28px] shadow-soft sm:block lg:aspect-[4/4.2]">
            <SafeImage src={content.image} alt="A friendly caregiver ready to help" fill sizes="(min-width: 1024px) 480px, 100vw" className="object-cover" />
          </div>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <li>
              <a href={settings.phoneHref} className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-card hover:ring-2 hover:ring-brand/30">
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-blush text-brand">
                  <Phone aria-hidden className="size-5" />
                </span>
                <span>
                  <span className="block text-sm text-muted">Prefer to call?</span>
                  <span className="font-semibold text-ink">{settings.phone}</span>
                </span>
              </a>
            </li>
            <li>
              <a href={settings.emailHref} className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-card hover:ring-2 hover:ring-brand/30">
                <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-blush text-brand">
                  <Mail aria-hidden className="size-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm text-muted">Email us</span>
                  <span className="block truncate font-semibold text-ink">{settings.email}</span>
                </span>
              </a>
            </li>
          </ul>
        </Reveal>
        <Reveal direction="right">
          <div className="rounded-[28px] bg-white p-6 shadow-soft ring-1 ring-line sm:p-8 md:p-10">
            <div className="mb-6 flex items-center gap-3">
              <span className="inline-flex size-12 items-center justify-center rounded-xl bg-brand-gradient text-white">
                <Clock3 aria-hidden className="size-6" />
              </span>
              <div>
                <h2 className="font-sans text-2xl font-bold">Appointment Request</h2>
                <p className="text-[15px] text-muted">Takes about two minutes</p>
              </div>
            </div>
            <Suspense fallback={<FormSkeleton />}>
              <AppointmentForm services={options} />
            </Suspense>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
