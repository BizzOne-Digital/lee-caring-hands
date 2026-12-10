import { Schema, model, models, type Model, type InferSchemaType } from "mongoose";

const ServiceSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 120 },
    shortDescription: { type: String, required: true, maxlength: 300 },
    description: { type: String, required: true, maxlength: 3000 },
    image: { type: String, default: "" },
    icon: { type: String, default: "heart" },
    features: { type: [String], default: [] },
    displayOrder: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: false },
  },
  { timestamps: true }
);
ServiceSchema.index({ isPublished: 1, displayOrder: 1 });

export type ServiceDoc = InferSchemaType<typeof ServiceSchema>;
export const Service: Model<ServiceDoc> = models.Service || model("Service", ServiceSchema);
