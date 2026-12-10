import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAdminPage } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { SiteSettings } from "@/models/SiteSettings";
import { siteConfig } from "@/config/site";
import { serialize } from "@/lib/utils";
import { AdminHeader } from "@/components/admin/ui";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { TableSkeleton } from "@/components/shared/Skeletons";
import type { SettingsInput } from "@/lib/validations";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <Suspense fallback={<TableSkeleton />}>
      <Settings />
    </Suspense>
  );
}

async function Settings() {
  await requireAdminPage();
  await connectDB();
  const s = await SiteSettings.findOne({ key: "main" }).lean();
  const initial: SettingsInput = {
    businessName: s?.businessName ?? siteConfig.businessName,
    logo: s?.logo ?? "",
    phone: s?.phone ?? siteConfig.phone,
    email: s?.email ?? siteConfig.email,
    whatsapp: s?.whatsapp ?? siteConfig.whatsappHref,
    footerDescription: s?.footerDescription ?? "",
    socialLinks: serialize<{ label: string; url: string }[]>(s?.socialLinks ?? []).map(({ label, url }) => ({ label, url })),
    seo: { defaultTitle: s?.seo?.defaultTitle ?? "", defaultDescription: s?.seo?.defaultDescription ?? "", ogImage: s?.seo?.ogImage ?? "" },
  };
  return (
    <>
      <AdminHeader title="Website Settings" description="Business details shown in the header, footer, contact page and structured data." />
      <SettingsForm initial={initial} />
    </>
  );
}
