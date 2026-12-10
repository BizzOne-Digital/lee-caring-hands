/**
 * Creates (or resets the password of) an admin user.
 * Reads ADMIN_EMAIL and ADMIN_PASSWORD from the environment. There is no default password.
 * After running, remove ADMIN_PASSWORD from your environment / .env.local.
 *
 *   npm run create-admin
 *   npm run create-admin -- --name "Lourdie Moneus" --reset
 */
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { connectDB } from "../src/lib/mongodb";
import { AdminUser } from "../src/models/AdminUser";
import { AdminSession } from "../src/models/AdminSession";
import { passwordProblems } from "./password-policy";

function arg(name: string) {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : undefined;
}


async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "";
  const name = arg("name") ?? "Administrator";
  const reset = process.argv.includes("--reset");
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Set a valid ADMIN_EMAIL.");
  const problems = passwordProblems(password);
  if (problems.length) throw new Error(`ADMIN_PASSWORD must contain: ${problems.join(", ")}.`);

  await connectDB();
  await AdminUser.syncIndexes();
  const existing = await AdminUser.findOne({ email }).select("_id").lean();
  const passwordHash = await bcrypt.hash(password, 12);
  if (existing) {
    if (!reset) throw new Error("An admin with this email already exists. Use --reset to change the password.");
    await AdminUser.updateOne({ _id: existing._id }, { $set: { passwordHash } });
    await AdminSession.deleteMany({ userId: existing._id }); // sign out everywhere
    console.log(`Password reset for ${email}. All sessions were signed out.`);
  } else {
    await AdminUser.create({ name, email, passwordHash, role: "admin" });
    console.log(`Admin created: ${email}`);
  }
  console.log("Now remove ADMIN_PASSWORD from your environment.");
}

main()
  .then(() => mongoose.disconnect())
  .catch(async (e) => {
    console.error("create-admin failed:", e instanceof Error ? e.message : e);
    await mongoose.disconnect();
    process.exit(1);
  });
