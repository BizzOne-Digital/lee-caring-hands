/**
 * Applies the owner-confirmed service list (src/config/content.ts > defaultServices) to the database.
 * - Updates existing services by slug and creates missing ones, all PUBLISHED, in the confirmed order.
 * - Keeps any image an admin has uploaded (/api/uploads/...).
 * - Unpublishes (does not delete) any other service, e.g. the earlier "Daily Living Support" proposal.
 * - Updates the "What types of elderly care support..." FAQ answer.
 *
 *   npm run sync-services
 *
 * Afterwards: redeploy (or restart the dev server) so cached public pages pick up the change.
 */
import mongoose from "mongoose";
import { connectDB } from "../src/lib/mongodb";
import { Service } from "../src/models/Service";
import { FAQ } from "../src/models/FAQ";
import { defaultFaqs, defaultServices } from "../src/config/content";

async function main() {
  await connectDB();
  const slugs = defaultServices.map((s) => s.slug);
  for (const [i, s] of defaultServices.entries()) {
    const existing = await Service.findOne({ slug: s.slug }).select("image").lean();
    const keepUpload = existing?.image?.startsWith("/api/uploads/");
    await Service.updateOne(
      { slug: s.slug },
      {
        $set: {
          title: s.title,
          shortDescription: s.shortDescription,
          description: s.description,
          icon: s.icon,
          features: s.features,
          displayOrder: i,
          isPublished: true,
          ...(keepUpload ? {} : { image: s.image }),
        },
      },
      { upsert: true, runValidators: true }
    );
    console.log(`${existing ? "updated" : "created"}: ${s.title}`);
  }
  const hidden = await Service.updateMany({ slug: { $nin: slugs }, isPublished: true }, { $set: { isPublished: false } });
  console.log(`unpublished other services: ${hidden.modifiedCount}`);

  const typesFaq = defaultFaqs.find((f) => f.question.startsWith("What types of elderly care support"));
  if (typesFaq) {
    const r = await FAQ.updateOne({ question: typesFaq.question }, { $set: { answer: typesFaq.answer } });
    console.log(`faq updated: ${r.modifiedCount}`);
  }
}

main()
  .then(() => mongoose.disconnect())
  .catch(async (e) => {
    console.error("sync-services failed:", e instanceof Error ? e.message : e);
    await mongoose.disconnect();
    process.exit(1);
  });
