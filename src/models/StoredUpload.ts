import { Schema, model, models, type Model, type InferSchemaType } from "mongoose";
import { uploadFolders } from "@/config/site";

const StoredUploadSchema = new Schema(
  {
    folder: { type: String, enum: uploadFolders, required: true },
    filename: { type: String, required: true, maxlength: 120 },
    originalName: { type: String, default: "", maxlength: 200 },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    data: { type: Buffer, required: true, select: false },
  },
  { timestamps: true }
);
StoredUploadSchema.index({ folder: 1, filename: 1 }, { unique: true });
StoredUploadSchema.index({ createdAt: -1 });

export type StoredUploadDoc = InferSchemaType<typeof StoredUploadSchema>;
export const StoredUpload: Model<StoredUploadDoc> = models.StoredUpload || model("StoredUpload", StoredUploadSchema);
