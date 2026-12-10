import { Schema, model, models, type Model, type InferSchemaType } from "mongoose";

const FAQSchema = new Schema(
  {
    question: { type: String, required: true, trim: true, maxlength: 250 },
    answer: { type: String, required: true, maxlength: 2000 },
    displayOrder: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);
FAQSchema.index({ isPublished: 1, displayOrder: 1 });
FAQSchema.index({ question: 1 }, { unique: true });

export type FAQDoc = InferSchemaType<typeof FAQSchema>;
export const FAQ: Model<FAQDoc> = models.FAQ || model("FAQ", FAQSchema);
