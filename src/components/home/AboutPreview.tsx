import { Heart } from "lucide-react";
import { SafeImage } from "@/components/shared/SafeImage";
import { SectionLabel } from "@/components/shared/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/animations/Reveal";
import { HeartbeatWatermark } from "@/components/shared/HeartbeatWatermark";
import type { PageContentMap } from "@/config/content";

export function AboutPreview({ content }: { content: PageContentMap }) {
  return (
    <section aria-labelledby="about-preview-heading" className="relative overflow-hidden py-20 md:py-28">
      <HeartbeatWatermark className="absolute -right-16 top-10 w-[420px] text-brand/[0.07] md:w-[520px]" />
      <div className="container-site grid items-center gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <Reveal direction="left" className="relative">
          <div aria-hidden className="absolute -bottom-4 -left-4 h-[85%] w-[85%] rounded-[28px] border-2 border-brand/30" />
          <div className="relative aspect-[7/5] overflow-hidden rounded-[28px] shadow-soft">
            <SafeImage
              src={content.aboutImage}
              alt="A smiling senior man talking with a caregiver"
              fill
              sizes="(min-width: 1024px) 640px, 100vw"
              className="object-cover"
            />
          </div>
          <span aria-hidden className="absolute -right-3 -top-5 inline-flex size-16 animate-float items-center justify-center rounded-2xl bg-white text-brand shadow-soft">
            <Heart className="size-8 fill-brand" />
          </span>
        </Reveal>
        <Reveal direction="right">
          <SectionLabel>{content.aboutLabel}</SectionLabel>
          <h2 id="about-preview-heading" className="text-section mt-3 font-bold">
            {content.aboutTitle} <em className="text-brand">{content.aboutHighlight}</em>
          </h2>
          <p className="mt-5 text-[17px] md:text-lg">{content.aboutText}</p>
          <ButtonLink href="/about" arrow className="mt-8">
            Learn More
          </ButtonLink>
        </Reveal>
      </div>
    </section>
  );
}
