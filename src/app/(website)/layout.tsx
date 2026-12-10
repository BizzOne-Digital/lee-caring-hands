import { TopBar } from "@/components/layout/TopBar";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ScrollProgress, BackToTop } from "@/components/layout/ScrollExtras";
import { MotionProvider } from "@/components/animations/MotionProvider";
import { getPublishedServices, getSettings } from "@/lib/data";
import { OrganizationJsonLd } from "@/components/shared/JsonLd";

export default async function WebsiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, services] = await Promise.all([getSettings(), getPublishedServices()]);
  return (
    <MotionProvider>
      <a href="#main" className="sr-only z-[70] rounded-lg bg-brand px-4 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to main content
      </a>
      <ScrollProgress />
      <TopBar settings={settings} />
      <Header phone={settings.phone} phoneHref={settings.phoneHref} logoUrl={settings.logo || undefined} />
      <main id="main">{children}</main>
      <Footer settings={settings} services={services} />
      <BackToTop />
      <OrganizationJsonLd settings={settings} />
    </MotionProvider>
  );
}
