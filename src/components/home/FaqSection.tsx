import { SectionHeading } from "@/components/shared/SectionHeading";
import { Reveal } from "@/components/animations/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import type { PublicFaq } from "@/lib/data";
import { FaqAccordion } from "./FaqAccordion";

export function FaqSection({ faqs, title }: { faqs: PublicFaq[]; title: string }) {
  if (faqs.length === 0) return null;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
  };
  return (
    <section aria-labelledby="faq-heading" className="py-20 md:py-28">
      <div className="container-site grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <SectionHeading id="faq-heading" label="FAQ" title={title} text="Answers to common questions about getting started. Can't find what you need? We're happy to talk." />
          <Reveal delay={0.1}>
            <ButtonLink href="/contact" variant="outline" arrow className="mt-8">
              Ask a Question
            </ButtonLink>
          </Reveal>
        </div>
        <Reveal direction="right">
          <FaqAccordion items={faqs} />
        </Reveal>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </section>
  );
}
