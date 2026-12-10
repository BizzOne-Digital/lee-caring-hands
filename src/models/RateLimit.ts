import { Schema, model, models, type Model, type InferSchemaType } from "mongoose";

/** Fixed-window rate limit counters that expire automatically (works across serverless instances). */
const RateLimitSchema = new Schema({
  key: { type: String, required: true, unique: true },
  count: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true },
});
RateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type RateLimitDoc = InferSchemaType<typeof RateLimitSchema>;
export const RateLimit: Model<RateLimitDoc> = models.RateLimit || model("RateLimit", RateLimitSchema);
