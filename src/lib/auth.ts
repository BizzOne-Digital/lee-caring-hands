import "server-only";
import { cache } from "react";
import { createHash, randomBytes } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { io } from "next/cache";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { AdminUser } from "@/models/AdminUser";
import { AdminSession } from "@/models/AdminSession";

export const SESSION_COOKIE = "lee_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours

export type CurrentAdmin = { id: string; name: string; email: string; role: string };

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

// Constant-cost comparison target so unknown emails take as long as wrong passwords.
const DUMMY_HASH = "$2b$12$UcUO4CUIgVtmg54rlpZQaO.YvAW7vAtU6.0gU/1egdiQ5/qxvY/1.";

export async function verifyCredentials(email: string, password: string): Promise<CurrentAdmin | null> {
  await connectDB();
  const user = await AdminUser.findOne({ email: email.toLowerCase() }).select("+passwordHash name email role").lean();
  const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok) return null;
  return { id: String(user._id), name: user.name, email: user.email, role: user.role ?? "admin" };
}

export async function createSession(userId: string) {
  await connectDB();
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await AdminSession.create({ tokenHash: hashToken(token), userId, expiresAt });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    await connectDB();
    await AdminSession.deleteOne({ tokenHash: hashToken(token) });
  }
  store.delete(SESSION_COOKIE);
}

/** Reads and validates the session against the database. Deduplicated per request. */
export const getCurrentAdmin = cache(async (): Promise<CurrentAdmin | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || token.length > 100) return null;
  try {
    await io(); // session expiry depends on the current time: always evaluate at request time
    await connectDB();
    const session = await AdminSession.findOne({ tokenHash: hashToken(token), expiresAt: { $gt: new Date() } })
      .select("userId")
      .lean();
    if (!session) return null;
    const user = await AdminUser.findById(session.userId).select("name email role").lean();
    if (!user) return null;
    return { id: String(user._id), name: user.name, email: user.email, role: user.role ?? "admin" };
  } catch {
    return null;
  }
});

/** For pages: redirect to login when not authenticated. */
export async function requireAdminPage(): Promise<CurrentAdmin> {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

export class UnauthorizedError extends Error {
  constructor() {
    super("Unauthorized");
  }
}

/** For server actions and API routes: throws when not authenticated. Call in EVERY mutation. */
export async function requireAdmin(): Promise<CurrentAdmin> {
  const admin = await getCurrentAdmin();
  if (!admin) throw new UnauthorizedError();
  return admin;
}
