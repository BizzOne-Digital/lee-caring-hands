import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { BenefitsBar } from "@/components/home/BenefitsBar";
import { AboutPreview } from "@/components/home/AboutPreview";
import { ServicesGrid } from "@/components/home/ServicesGrid";
import { WhyChooseUs } from "@/components/home/WhyChooseUs";
import { HowItWorks } from "@/components/home/HowItWorks";
import { FaqSection } from "@/components/home/FaqSection";
import { CtaBanner } from "@/components/shared/CtaBanner";
import { getPage, getPublishedFaqs, getPublishedServices, getSettings } from "@/lib/data";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("home");
  return buildMetadata({ title: page.seoTitle, description: page.seoDescription, path: "/", absoluteTitle: true });
}

export default async function HomePage() {
  const [{ content }, services, faqs, settings] = await Promise.all([getPage("home"), getPublishedServices(), getPublishedFaqs(), getSettings()]);
  return (
    <>
      <Hero content={content} phone={settings.phone} phoneHref={settings.phoneHref} />
      <BenefitsBar />
      <AboutPreview content={content} />
      <ServicesGrid services={services} content={content} />
      <WhyChooseUs content={content} />
      <HowItWorks title={content.stepsTitle} />
      <FaqSection faqs={faqs} title={content.faqTitle} />
      <CtaBanner />
    </>
  );
}
