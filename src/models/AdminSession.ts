import { Schema, model, models, type Model, type InferSchemaType } from "mongoose";

/** Database-backed admin sessions. Only a SHA-256 hash of the cookie token is stored. */
const AdminSessionSchema = new Schema(
  {
    tokenHash: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: "AdminUser", required: true, index: true },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);
AdminSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type AdminSessionDoc = InferSchemaType<typeof AdminSessionSchema>;
export const AdminSession: Model<AdminSessionDoc> = models.AdminSession || model("AdminSession", AdminSessionSchema);
