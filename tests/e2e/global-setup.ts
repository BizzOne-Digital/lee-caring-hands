import mongoose from "mongoose";
import { existsSync } from "node:fs";

/** Test DB only: clears rate-limit counters so repeated local runs are not throttled. */
export default async function globalSetup() {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  const uri = process.env.MONGODB_URI;
  if (!uri || !/127\.0\.0\.1|localhost/.test(uri)) return; // never touch a remote database
  await mongoose.connect(uri);
  await mongoose.connection.db?.collection("ratelimits").deleteMany({});
  await mongoose.disconnect();
}
