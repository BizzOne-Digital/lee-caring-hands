import { HandHeart, UserRoundCheck, HeartHandshake, Armchair } from "lucide-react";
import { SafeImage } from "@/components/shared/SafeImage";
import { SectionLabel } from "@/components/shared/SectionHeading";
import { Reveal, Stagger, StaggerItem } from "@/components/animations/Reveal";
import type { PageContentMap } from "@/config/content";

const values = [
  { icon: HandHeart, title: "Respect and Dignity", text: "Every person is treated with courtesy, patience, and respect for their choices." },
  { icon: UserRoundCheck, title: "Personalized Attention", text: "Support is discussed around individual routines, preferences, and needs." },
  { icon: HeartHandshake, title: "Compassionate Support", text: "A warm, caring approach that puts seniors and families at ease." },
  { icon: Armchair, title: "Comfort and Independence", text: "Helping seniors stay comfortable and independent in the place they call home." },
];

export function WhyChooseUs({ content }: { content: PageContentMap }) {
  return (
    <section aria-labelledby="why-heading" className="relative overflow-hidden py-20 md:py-28">
      <div aria-hidden className="absolute right-0 top-0 -z-10 h-full w-1/2 rounded-l-[80px] bg-blush/60" />
      <div className="container-site grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <Reveal>
            <SectionLabel>Why Choose Us</SectionLabel>
            <h2 id="why-heading" className="text-section mt-3 font-bold">
              {content.whyTitle}
            </h2>
            <p className="mt-5 text-[17px] md:text-lg">{content.whyText}</p>
          </Reveal>
          <Stagger className="mt-10 grid gap-5 sm:grid-cols-2">
            {values.map(({ icon: Icon, title, text }) => (
              <StaggerItem key={title} className="rounded-3xl border border-line bg-white p-6 shadow-card transition hover:-translate-y-1 hover:shadow-soft">
                <span className="inline-flex size-12 items-center justify-center rounded-xl bg-brand-gradient text-white shadow-brand">
                  <Icon aria-hidden className="size-6" strokeWidth={1.8} />
                </span>
                <h3 className="mt-4 font-sans text-lg font-bold">{title}</h3>
                <p className="mt-1.5 text-[15.5px] leading-relaxed">{text}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
        <Reveal direction="right" className="relative order-first lg:order-last">
          <div className="relative aspect-[14/11] overflow-hidden rounded-[32px] shadow-soft lg:aspect-[4/5]">
            <SafeImage src={content.whyImage} alt="A caregiver offering a supportive hand to a senior" fill sizes="(min-width: 1024px) 560px, 100vw" className="object-cover" />
          </div>
          <div aria-hidden className="absolute -bottom-6 -left-6 -z-10 size-40 rounded-[32px] bg-brand-gradient opacity-90" />
        </Reveal>
      </div>
    </section>
  );
}
