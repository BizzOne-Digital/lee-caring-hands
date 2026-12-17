import type { Metadata } from "next";
import { Target, Eye, HeartHandshake, Scale, Crown, UserRoundCheck, Ear, Search, MessagesSquare } from "lucide-react";
import { PageBanner } from "@/components/shared/PageBanner";
import { SafeImage } from "@/components/shared/SafeImage";
import { SectionHeading, SectionLabel } from "@/components/shared/SectionHeading";
import { CtaBanner } from "@/components/shared/CtaBanner";
import { HeartbeatWatermark } from "@/components/shared/HeartbeatWatermark";
import { Reveal, Stagger, StaggerItem } from "@/components/animations/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { getPage } from "@/lib/data";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const p = await getPage("about");
  return buildMetadata({ title: p.seoTitle, description: p.seoDescription, path: "/about" });
}

const values = [
  { icon: HeartHandshake, title: "Compassion", text: "We approach every person with warmth, kindness, and genuine care." },
  { icon: Scale, title: "Respect", text: "We honor each senior's voice, choices, routines, and privacy." },
  { icon: Crown, title: "Dignity", text: "We protect self-worth and independence in every interaction." },
  { icon: UserRoundCheck, title: "Personalized Care", text: "We listen first, so support reflects the individual, not a checklist." },
];

const approach = [
  { icon: Ear, title: "We listen", text: "To seniors and their families, about daily life, preferences, and concerns." },
  { icon: Search, title: "We understand", text: "Individual needs, routines, and what matters most to feel comfortable at home." },
  { icon: MessagesSquare, title: "We discuss options", text: "Openly and honestly, so you can decide what support may be suitable." },
];

export default async function AboutPage() {
  const { content } = await getPage("about");
  return (
    <>
      <PageBanner title="About Us" crumb="About Us" text={content.bannerText} image={content.bannerImage} />

      <section aria-labelledby="story-heading" className="relative overflow-hidden py-20 md:py-28">
        <HeartbeatWatermark className="absolute -left-24 bottom-0 w-[420px] text-brand/[0.06]" />
        <div className="container-site grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal direction="left" className="relative">
            <div className="relative aspect-[14/11] overflow-hidden rounded-[32px] shadow-soft">
              <SafeImage src={content.storyImage} alt="A caregiver and a senior sharing a warm conversation at home" fill sizes="(min-width: 1024px) 580px, 100vw" className="object-cover" />
            </div>
            <div aria-hidden className="absolute -right-5 -top-5 -z-10 size-36 rounded-[28px] bg-blush" />
            <div aria-hidden className="absolute -bottom-5 -left-5 -z-10 h-24 w-40 rounded-[24px] bg-brand-gradient" />
          </Reveal>
          <Reveal direction="right">
            <SectionLabel>Our Story</SectionLabel>
            <h2 id="story-heading" className="text-section mt-3 font-bold">
              {content.storyTitle} <em className="text-brand">{content.storyHighlight}</em>
            </h2>
            <p className="mt-5 text-[17px] md:text-lg">{content.storyText}</p>
            <p className="mt-4 text-[17px] md:text-lg">{content.storyText2}</p>
          </Reveal>
        </div>
      </section>

      <section aria-label="Mission and vision" className="bg-warm py-20 md:py-24">
        <div className="container-site grid gap-6 md:grid-cols-2">
          {[
            { icon: Target, title: "Our Mission", text: content.mission, dark: true },
            { icon: Eye, title: "Our Vision", text: content.vision, dark: false },
          ].map(({ icon: Icon, title, text, dark }, i) => (
            <Reveal key={title} direction={i === 0 ? "left" : "right"}>
              <article
                className={`relative h-full overflow-hidden rounded-[28px] p-8 md:p-10 ${dark ? "bg-brand-gradient text-white shadow-brand" : "border border-line bg-white shadow-card"}`}
              >
                <span className={`inline-flex size-14 items-center justify-center rounded-2xl ${dark ? "bg-white/15" : "bg-blush text-brand"}`}>
                  <Icon aria-hidden className="size-7" />
                </span>
                <h2 className={`mt-6 text-3xl font-bold ${dark ? "text-white" : ""}`}>{title}</h2>
                <p className={`mt-3 text-lg ${dark ? "text-white/90" : ""}`}>{text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section aria-labelledby="values-heading" className="py-20 md:py-28">
        <div className="container-site">
          <SectionHeading id="values-heading" label="Core Values" title="What Guides" highlight="Everything We Do" center />
          <Stagger className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map(({ icon: Icon, title, text }) => (
              <StaggerItem key={title} as="article" className="group rounded-3xl border border-line bg-white p-7 text-center shadow-card transition hover:-translate-y-1.5 hover:shadow-soft">
                <span className="mx-auto inline-flex size-16 items-center justify-center rounded-full bg-blush text-brand transition group-hover:bg-brand group-hover:text-white">
                  <Icon aria-hidden className="size-8" strokeWidth={1.6} />
                </span>
                <h3 className="mt-5 font-sans text-xl font-bold">{title}</h3>
                <p className="mt-2 text-[16px]">{text}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section aria-labelledby="approach-heading" className="bg-warm py-20 md:py-28">
        <div className="container-site grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <Reveal>
              <SectionLabel>Our Approach</SectionLabel>
              <h2 id="approach-heading" className="text-section mt-3 font-bold">
                {content.approachTitle}
              </h2>
              <p className="mt-5 text-[17px] md:text-lg">{content.approachText}</p>
            </Reveal>
            <Stagger as="ul" className="mt-8 space-y-4">
              {approach.map(({ icon: Icon, title, text }) => (
                <StaggerItem as="li" key={title} className="flex gap-4 rounded-2xl bg-white p-5 shadow-card">
                  <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-white">
                    <Icon aria-hidden className="size-6" />
                  </span>
                  <div>
                    <h3 className="font-sans text-lg font-bold">{title}</h3>
                    <p className="text-[16px]">{text}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
            <Reveal delay={0.1}>
              <ButtonLink href="/book-appointment" arrow className="mt-8">
                Request a Consultation
              </ButtonLink>
            </Reveal>
          </div>
          <Reveal direction="right" className="relative">
            <div className="relative aspect-[14/11] overflow-hidden rounded-[32px] shadow-soft">
              <SafeImage src={content.approachImage} alt="A caregiver listening attentively to a senior and family member" fill sizes="(min-width: 1024px) 580px, 100vw" className="object-cover" />
            </div>
          </Reveal>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
