import { Schema, model, models, type Model, type InferSchemaType } from "mongoose";

const PageContentSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, maxlength: 60 },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    sections: { type: Schema.Types.Mixed, default: {} },
    seoTitle: { type: String, default: "", maxlength: 120 },
    seoDescription: { type: String, default: "", maxlength: 300 },
  },
  { timestamps: true, minimize: false }
);

export type PageContentDoc = InferSchemaType<typeof PageContentSchema>;
export const PageContent: Model<PageContentDoc> = models.PageContent || model("PageContent", PageContentSchema);
