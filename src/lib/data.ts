import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { connectDB, isDbConfigured } from "@/lib/mongodb";
import { tags } from "@/lib/cache";
import { serialize } from "@/lib/utils";
import { PageContent } from "@/models/PageContent";
import { Service } from "@/models/Service";
import { FAQ } from "@/models/FAQ";
import { SiteSettings } from "@/models/SiteSettings";
import { defaultContent, defaultFaqs, defaultServices, pageRegistry, type PageContentMap, type PageSlug } from "@/config/content";
import { siteConfig } from "@/config/site";

/*
 * Public, cached reads. Each function is tagged so admin mutations can expire it immediately
 * with updateTag(). When the database is not configured (local preview / first build) the
 * verified defaults are used. A failed DB read is cached only briefly so it recovers quickly.
 */

export interface PublicService {
  _id: string;
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  image: string;
  icon: string;
  features: string[];
}
export interface PublicFaq {
  _id: string;
  question: string;
  answer: string;
}
export interface PublicSettings {
  businessName: string;
  logo: string;
  phone: string;
  phoneHref: string;
  email: string;
  emailHref: string;
  whatsapp: string;
  footerDescription: string;
  socialLinks: { label: string; url: string }[];
  seo: { defaultTitle: string; defaultDescription: string; ogImage: string };
}
export interface PublicPage {
  content: PageContentMap;
  seoTitle: string;
  seoDescription: string;
}

const DEFAULT_FOOTER =
  "Compassionate, respectful, and personalized support that helps seniors live comfortably with dignity at home.";

function fallbackSettings(): PublicSettings {
  return {
    businessName: siteConfig.businessName,
    logo: "",
    phone: siteConfig.phone,
    phoneHref: siteConfig.phoneHref,
    email: siteConfig.email,
    emailHref: siteConfig.emailHref,
    whatsapp: siteConfig.whatsappHref,
    footerDescription: DEFAULT_FOOTER,
    socialLinks: [],
    seo: { defaultTitle: siteConfig.businessName, defaultDescription: siteConfig.defaultDescription, ogImage: "" },
  };
}

function shortLife() {
  cacheLife({ stale: 30, revalidate: 30, expire: 60 });
}

export async function getSettings(): Promise<PublicSettings> {
  "use cache";
  cacheTag(tags.settings);
  cacheLife("days");
  if (!isDbConfigured()) return fallbackSettings();
  try {
    await connectDB();
    const s = await SiteSettings.findOne({ key: "main" }).select("-_id -__v -createdAt -updatedAt").lean();
    if (!s) return fallbackSettings();
    const base = fallbackSettings();
    const digits = (s.phone || "").replace(/\D/g, "");
    return {
      ...base,
      businessName: s.businessName || base.businessName,
      logo: s.logo || "",
      phone: s.phone || base.phone,
      phoneHref: digits ? `tel:+${digits.length === 10 ? "1" + digits : digits}` : base.phoneHref,
      email: s.email || base.email,
      emailHref: `mailto:${s.email || base.email}`,
      whatsapp: s.whatsapp || "",
      footerDescription: s.footerDescription || DEFAULT_FOOTER,
      socialLinks: serialize<{ label: string; url: string }[]>(s.socialLinks ?? []).map(({ label, url }) => ({ label, url })),
      seo: {
        defaultTitle: s.seo?.defaultTitle || base.seo.defaultTitle,
        defaultDescription: s.seo?.defaultDescription || base.seo.defaultDescription,
        ogImage: s.seo?.ogImage || "",
      },
    };
  } catch (err) {
    console.error("[data] settings read failed", err instanceof Error ? err.message : err);
    shortLife();
    return fallbackSettings();
  }
}

export async function getPage(slug: PageSlug): Promise<PublicPage> {
  "use cache";
  cacheTag(tags.page(slug));
  cacheLife("days");
  const reg = pageRegistry[slug];
  const fallback: PublicPage = { content: defaultContent(slug), seoTitle: reg.seoTitle, seoDescription: reg.seoDescription };
  if (!isDbConfigured()) return fallback;
  try {
    await connectDB();
    const doc = await PageContent.findOne({ slug }).select("sections seoTitle seoDescription").lean();
    if (!doc) return fallback;
    const sections = (doc.sections ?? {}) as Record<string, unknown>;
    const content = { ...fallback.content };
    for (const field of reg.fields) {
      const v = sections[field.key];
      if (typeof v === "string" && v.trim() !== "") content[field.key] = v;
    }
    return { content, seoTitle: doc.seoTitle || reg.seoTitle, seoDescription: doc.seoDescription || reg.seoDescription };
  } catch (err) {
    console.error("[data] page read failed", err instanceof Error ? err.message : err);
    shortLife();
    return fallback;
  }
}

export async function getPublishedServices(): Promise<PublicService[]> {
  "use cache";
  cacheTag(tags.services);
  cacheLife("days");
  const fallback = defaultServices.map((s) => ({ ...s, _id: s.slug }));
  if (!isDbConfigured()) return fallback;
  try {
    await connectDB();
    const docs = await Service.find({ isPublished: true })
      .sort({ displayOrder: 1, createdAt: 1 })
      .select("title slug shortDescription description image icon features")
      .lean();
    return serialize<PublicService[]>(docs);
  } catch (err) {
    console.error("[data] services read failed", err instanceof Error ? err.message : err);
    shortLife();
    return fallback;
  }
}

export async function getPublishedFaqs(): Promise<PublicFaq[]> {
  "use cache";
  cacheTag(tags.faqs);
  cacheLife("days");
  const fallback = defaultFaqs.map((f, i) => ({ ...f, _id: `faq-${i}` }));
  if (!isDbConfigured()) return fallback;
  try {
    await connectDB();
    const docs = await FAQ.find({ isPublished: true }).sort({ displayOrder: 1, createdAt: 1 }).select("question answer").lean();
    return serialize<PublicFaq[]>(docs);
  } catch (err) {
    console.error("[data] faq read failed", err instanceof Error ? err.message : err);
    shortLife();
    return fallback;
  }
}
