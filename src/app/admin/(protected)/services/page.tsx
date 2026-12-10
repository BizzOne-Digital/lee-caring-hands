import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAdminPage } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Service } from "@/models/Service";
import { serialize } from "@/lib/utils";
import { AdminHeader } from "@/components/admin/ui";
import { ServicesManager, type AdminService } from "@/components/admin/ServicesManager";
import { TableSkeleton } from "@/components/shared/Skeletons";

export const metadata: Metadata = { title: "Services" };

export default function ServicesAdminPage() {
  return (
    <Suspense fallback={<TableSkeleton />}>
      <Services />
    </Suspense>
  );
}

async function Services() {
  await requireAdminPage();
  await connectDB();
  const services = serialize<AdminService[]>(
    await Service.find().sort({ displayOrder: 1, createdAt: 1 }).select("title slug shortDescription description image icon features displayOrder isPublished").lean()
  );
  return (
    <>
      <AdminHeader
        title="Services"
        description="Only published services appear on the website. Confirm every service with the business owner before publishing."
      />
      <ServicesManager services={services} />
    </>
  );
}
