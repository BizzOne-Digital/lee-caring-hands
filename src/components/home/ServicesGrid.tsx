import Link from "next/link";
import { SafeImage } from "@/components/shared/SafeImage";
import { ServiceIcon } from "@/components/shared/ServiceIcon";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { ButtonLink, ArrowIcon } from "@/components/ui/Button";
import { Stagger, StaggerItem } from "@/components/animations/Reveal";
import type { PublicService } from "@/lib/data";
import type { PageContentMap } from "@/config/content";

export function ServicesGrid({ services, content }: { services: PublicService[]; content: PageContentMap }) {
  if (services.length === 0) return null;
  return (
    <section aria-labelledby="services-heading" className="bg-warm py-20 md:py-28">
      <div className="container-site">
        <SectionHeading label="Our Services" title={content.servicesTitle} text={content.servicesText} center />
        <Stagger className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {services.map((s) => (
            <StaggerItem key={s._id} as="article" className="h-full">
              <Link
                href={`/services#${s.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-card transition duration-300 hover:-translate-y-1.5 hover:shadow-soft"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <SafeImage
                    src={s.image}
                    alt=""
                    fill
                    sizes="(min-width: 1280px) 240px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="relative flex flex-1 flex-col p-5 pt-9">
                  <span className="absolute -top-7 left-5 inline-flex size-14 items-center justify-center rounded-2xl bg-white text-brand shadow-card ring-1 ring-line">
                    <ServiceIcon name={s.icon} className="size-7" />
                  </span>
                  <h3 className="font-sans text-lg font-bold text-ink">{s.title}</h3>
                  <p className="mt-2 flex-1 text-[15.5px] leading-relaxed">{s.shortDescription}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-[15px] font-semibold text-brand">
                    Learn More <ArrowIcon />
                  </span>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
        <div className="mt-12 text-center">
          <ButtonLink href="/services" variant="outline" arrow>
            View All Services
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
