/**
 * Idempotent seed: page content, FAQs, draft services and site settings.
 * Existing records are never overwritten (insert-if-missing), so it is safe to re-run.
 *
 *   npm run seed                      # services are created as DRAFTS (not shown publicly)
 *   npm run seed -- --publish-services  # preview only: publish the proposed services
 *
 * Does NOT create an admin user. Use `npm run create-admin`.
 */
import mongoose from "mongoose";
import { connectDB } from "../src/lib/mongodb";
import { PageContent } from "../src/models/PageContent";
import { Service } from "../src/models/Service";
import { FAQ } from "../src/models/FAQ";
import { SiteSettings } from "../src/models/SiteSettings";
import { defaultContent, defaultFaqs, defaultServices, pageRegistry, pageSlugs } from "../src/config/content";
import { siteConfig } from "../src/config/site";

const publish = process.argv.includes("--publish-services");

async function main() {
  await connectDB();
  // Ensure indexes (unique constraints, TTL indexes) exist.
  await Promise.all(mongoose.modelNames().map((n) => mongoose.model(n).syncIndexes()));
  await import("../src/models/AdminUser").then((m) => m.AdminUser.syncIndexes());
  await import("../src/models/AdminSession").then((m) => m.AdminSession.syncIndexes());
  await import("../src/models/Appointment").then((m) => m.Appointment.syncIndexes());
  await import("../src/models/ContactMessage").then((m) => m.ContactMessage.syncIndexes());
  await import("../src/models/StoredUpload").then((m) => m.StoredUpload.syncIndexes());
  await import("../src/models/RateLimit").then((m) => m.RateLimit.syncIndexes());

  for (const slug of pageSlugs) {
    const reg = pageRegistry[slug];
    const r = await PageContent.updateOne(
      { slug },
      { $setOnInsert: { slug, title: reg.title, sections: defaultContent(slug), seoTitle: reg.seoTitle, seoDescription: reg.seoDescription } },
      { upsert: true }
    );
    console.log(`page ${slug}: ${r.upsertedCount ? "created" : "kept existing"}`);
  }

  for (const [i, s] of defaultServices.entries()) {
    const r = await Service.updateOne({ slug: s.slug }, { $setOnInsert: { ...s, displayOrder: i, isPublished: publish } }, { upsert: true });
    console.log(`service ${s.slug}: ${r.upsertedCount ? `created (${publish ? "published" : "draft"})` : "kept existing"}`);
  }

  for (const [i, f] of defaultFaqs.entries()) {
    const r = await FAQ.updateOne({ question: f.question }, { $setOnInsert: { ...f, displayOrder: i, isPublished: true } }, { upsert: true });
    console.log(`faq ${i + 1}: ${r.upsertedCount ? "created" : "kept existing"}`);
  }

  const r = await SiteSettings.updateOne(
    { key: "main" },
    {
      $setOnInsert: {
        key: "main",
        businessName: siteConfig.businessName,
        phone: siteConfig.phone,
        email: siteConfig.email,
        whatsapp: siteConfig.whatsappHref,
        footerDescription: "Compassionate, respectful, and personalized support that helps seniors live comfortably with dignity at home.",
        socialLinks: [],
        seo: { defaultTitle: siteConfig.businessName, defaultDescription: siteConfig.defaultDescription, ogImage: "" },
      },
    },
    { upsert: true }
  );
  console.log(`settings: ${r.upsertedCount ? "created" : "kept existing"}`);
  if (!publish) console.log("\nServices were created as drafts. Publish each one in Admin > Services after the owner confirms it.");
}

main()
  .then(() => mongoose.disconnect())
  .catch(async (e) => {
    console.error("Seed failed:", e instanceof Error ? e.message : e);
    await mongoose.disconnect();
    process.exit(1);
  });
