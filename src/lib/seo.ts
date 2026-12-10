import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

const hasRealDomain = Boolean(process.env.NEXT_PUBLIC_SITE_URL);

export function buildMetadata({
  title,
  description,
  path,
  absoluteTitle,
  image = "/images/misc/social-share.webp",
}: {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
  image?: string;
}): Metadata {
  const fullTitle = absoluteTitle ? `${title} | ${siteConfig.businessName}` : title;
  return {
    title: absoluteTitle ? { absolute: fullTitle } : title,
    description,
    // Canonical URLs are only emitted once the production domain is configured.
    alternates: hasRealDomain ? { canonical: path } : undefined,
    openGraph: {
      type: "website",
      siteName: siteConfig.businessName,
      title: fullTitle,
      description,
      url: path,
      locale: "en_US",
      images: [{ url: image, width: 1200, height: 630, alt: siteConfig.businessName }],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [image] },
  };
}
