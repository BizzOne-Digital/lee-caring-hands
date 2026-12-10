import { getImageProps } from "next/image";
import { resolveImageSrc } from "@/lib/images";
import type { PageContentMap } from "@/config/content";
import { HeroContent } from "./HeroContent";

/** Art-directed hero: separate desktop and mobile crops, only the visible one is downloaded. */
export function Hero({ content, phone, phoneHref }: { content: PageContentMap; phone: string; phoneHref: string }) {
  const desktopSrc = resolveImageSrc(content.heroImage);
  const mobileSrc = resolveImageSrc(content.heroImageMobile);
  const common = { alt: "A caregiver in red scrubs sharing a warm moment with a smiling senior woman at home", priority: true, sizes: "100vw" } as const;
  const {
    props: { srcSet: desktop },
  } = getImageProps({ ...common, src: desktopSrc, width: 2400, height: 1200, quality: 75, unoptimized: desktopSrc.startsWith("/api/") });
  const {
    props: { srcSet: mobile, ...rest },
  } = getImageProps({ ...common, src: mobileSrc, width: 1080, height: 1600, quality: 75, unoptimized: mobileSrc.startsWith("/api/") });

  return (
    <section aria-labelledby="hero-heading" className="relative isolate overflow-hidden bg-warm">
      {/* Desktop: warm white gradient keeps the left side clean and text readable */}
      <div aria-hidden className="absolute inset-0 -z-10 hidden bg-gradient-to-r from-warm via-warm/90 via-40% to-transparent to-70% md:block" />

      <div className="container-site relative pb-6 pt-10 md:pb-36 md:pt-20 lg:min-h-[640px] lg:pb-44 lg:pt-24">
        <HeroContent content={content} phone={phone} phoneHref={phoneHref} />
      </div>

      {/* Mobile: photo block below the content. Desktop: full-bleed background behind it. */}
      <div className="hero-media relative -z-20 aspect-[10/9] w-full sm:aspect-[16/10] md:absolute md:inset-0 md:aspect-auto">
        <picture>
          <source media="(min-width: 768px)" srcSet={desktop} />
          <source media="(max-width: 767px)" srcSet={mobile} />
          <img {...rest} alt={common.alt} className="h-full w-full object-cover object-bottom md:object-[75%_center]" />
        </picture>
        <div aria-hidden className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-warm to-transparent md:hidden" />
      </div>

      {/* Flowing red wave */}
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 md:z-0">
        <svg viewBox="0 0 1440 140" preserveAspectRatio="none" className="block h-16 w-full md:h-28">
          <path d="M0 70C220 130 420 30 720 80C1000 126 1220 40 1440 10V140H0Z" fill="#fff" />
          <path d="M0 64C240 128 440 22 720 72C1000 120 1220 34 1440 4" fill="none" stroke="url(#wave)" strokeWidth="10" />
          <defs>
            <linearGradient id="wave" x1="0" x2="1">
              <stop offset="0" stopColor="#A9000D" />
              <stop offset="1" stopColor="#EF1726" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    </section>
  );
}
