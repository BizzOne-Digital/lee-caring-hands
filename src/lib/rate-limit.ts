import "server-only";
import { createHash } from "crypto";
import { headers } from "next/headers";
import { connectDB } from "@/lib/mongodb";
import { RateLimit } from "@/models/RateLimit";

export async function clientIpHash(): Promise<string> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  return createHash("sha256").update(`${ip}:${process.env.AUTH_SECRET ?? ""}`).digest("hex").slice(0, 32);
}

/**
 * Fixed-window limiter stored in MongoDB so limits hold across serverless instances.
 * Returns true when the request is allowed.
 */
export async function rateLimit(bucket: string, id: string, limit: number, windowSeconds: number): Promise<boolean> {
  await connectDB();
  const windowStart = Math.floor(Date.now() / 1000 / windowSeconds);
  const key = `${bucket}:${id}:${windowStart}`;
  const doc = await RateLimit.findOneAndUpdate(
    { key },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((windowStart + 1) * windowSeconds * 1000) } },
    { upsert: true, new: true, projection: { count: 1 } }
  ).lean();
  return (doc?.count ?? 1) <= limit;
}
