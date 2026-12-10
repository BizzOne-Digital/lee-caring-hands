import { siteConfig } from "@/config/site";
import type { PublicSettings } from "@/lib/data";

/** Only verified facts: name, phone, email, URL, logo. No address, ratings, reviews or credentials. */
export function OrganizationJsonLd({ settings }: { settings: PublicSettings }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: settings.businessName,
    url: siteConfig.siteUrl,
    logo: `${siteConfig.siteUrl}/icon.svg`,
    telephone: settings.phone,
    email: settings.email,
    description: siteConfig.defaultDescription,
    contactPoint: {
      "@type": "ContactPoint",
      telephone: settings.phone,
      email: settings.email,
      contactType: "customer service",
      availableLanguage: ["English"],
    },
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
