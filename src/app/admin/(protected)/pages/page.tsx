import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireAdminPage } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { PageContent } from "@/models/PageContent";
import { pageRegistry, pageSlugs, defaultContent, type PageSlug } from "@/config/content";
import { AdminHeader } from "@/components/admin/ui";
import { PageEditor } from "@/components/admin/PageEditor";
import { TableSkeleton } from "@/components/shared/Skeletons";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Page Content" };
type SP = Promise<Record<string, string | string[] | undefined>>;

export default function PagesPage({ searchParams }: { searchParams: SP }) {
  return (
    <Suspense fallback={<TableSkeleton />}>
      <Pages searchParams={searchParams} />
    </Suspense>
  );
}

async function Pages({ searchParams }: { searchParams: SP }) {
  await requireAdminPage();
  const sp = await searchParams;
  const slug = (pageSlugs as readonly string[]).includes(String(sp.page)) ? (sp.page as PageSlug) : "home";
  await connectDB();
  const doc = await PageContent.findOne({ slug }).select("sections seoTitle seoDescription updatedAt").lean();
  const reg = pageRegistry[slug];
  const stored = (doc?.sections ?? {}) as Record<string, unknown>;
  const values = defaultContent(slug);
  for (const f of reg.fields) if (typeof stored[f.key] === "string") values[f.key] = stored[f.key] as string;

  return (
    <>
      <AdminHeader title="Page Content" description="Edit headings, text, images and SEO. Changes go live as soon as you save." />
      <nav aria-label="Pages" className="mb-6 flex flex-wrap gap-2">
        {pageSlugs.map((s) => (
          <Link
            key={s}
            href={`/admin/pages?page=${s}`}
            aria-current={s === slug ? "page" : undefined}
            className={cn("inline-flex min-h-10 items-center rounded-lg px-4 text-sm font-semibold", s === slug ? "bg-brand-gradient text-white" : "bg-white ring-1 ring-line hover:text-brand")}
          >
            {pageRegistry[s].title}
          </Link>
        ))}
      </nav>
      <PageEditor
        key={slug}
        slug={slug}
        fields={reg.fields.map(({ key, label, type, group }) => ({ key, label, type, group }))}
        initial={values}
        initialSeo={{ seoTitle: doc?.seoTitle || reg.seoTitle, seoDescription: doc?.seoDescription || reg.seoDescription }}
        hasSeo={slug !== "global"}
        updatedAt={doc?.updatedAt ? new Date(doc.updatedAt as Date).toISOString() : null}
      />
    </>
  );
}
