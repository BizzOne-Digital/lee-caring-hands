import { Schema, model, models, type Model, type InferSchemaType } from "mongoose";

const SiteSettingsSchema = new Schema(
  {
    key: { type: String, default: "main", unique: true },
    businessName: { type: String, required: true, maxlength: 120 },
    logo: { type: String, default: "" },
    phone: { type: String, required: true, maxlength: 30 },
    email: { type: String, required: true, maxlength: 200 },
    whatsapp: { type: String, default: "", maxlength: 200 },
    footerDescription: { type: String, default: "", maxlength: 600 },
    socialLinks: {
      type: [{ label: { type: String, maxlength: 40 }, url: { type: String, maxlength: 300 } }],
      default: [],
    },
    seo: {
      defaultTitle: { type: String, default: "", maxlength: 120 },
      defaultDescription: { type: String, default: "", maxlength: 300 },
      ogImage: { type: String, default: "" },
    },
  },
  { timestamps: true }
);

export type SiteSettingsDoc = InferSchemaType<typeof SiteSettingsSchema>;
export const SiteSettings: Model<SiteSettingsDoc> = models.SiteSettings || model("SiteSettings", SiteSettingsSchema);
