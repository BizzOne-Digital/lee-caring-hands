import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAdminPage } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { FAQ } from "@/models/FAQ";
import { serialize } from "@/lib/utils";
import { AdminHeader } from "@/components/admin/ui";
import { FaqManager, type AdminFaq } from "@/components/admin/FaqManager";
import { TableSkeleton } from "@/components/shared/Skeletons";

export const metadata: Metadata = { title: "FAQs" };

export default function FaqsPage() {
  return (
    <Suspense fallback={<TableSkeleton />}>
      <Faqs />
    </Suspense>
  );
}

async function Faqs() {
  await requireAdminPage();
  await connectDB();
  const faqs = serialize<AdminFaq[]>(await FAQ.find().sort({ displayOrder: 1, createdAt: 1 }).select("question answer displayOrder isPublished").lean());
  return (
    <>
      <AdminHeader title="FAQs" description="Published questions appear on the homepage. Keep answers general and avoid promises." />
      <FaqManager faqs={faqs} />
    </>
  );
}
