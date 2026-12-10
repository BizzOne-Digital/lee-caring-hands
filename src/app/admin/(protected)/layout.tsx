import { Suspense } from "react";
import { requireAdminPage } from "@/lib/auth";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { TableSkeleton } from "@/components/shared/Skeletons";

// Auth-gated admin pages always block on the session read; they are not meant to be instant.
export const instant = false;

/** Session is checked here for the shell AND again inside each page and every server action. */
export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<ShellFallback />}>
      <Gate>{children}</Gate>
    </Suspense>
  );
}

async function Gate({ children }: { children: React.ReactNode }) {
  const admin = await requireAdminPage();
  return (
    <div className="lg:flex">
      <AdminSidebar name={admin.name} email={admin.email} />
      <div className="min-w-0 flex-1">
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">{children}</main>
      </div>
    </div>
  );
}

function ShellFallback() {
  return (
    <div className="mx-auto max-w-7xl p-6 lg:pl-80">
      <TableSkeleton />
    </div>
  );
}
