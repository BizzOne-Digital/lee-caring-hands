"use server";

import { redirect } from "next/navigation";
import { loginSchema } from "@/lib/validations";
import { createSession, destroySession, verifyCredentials } from "@/lib/auth";
import { clientIpHash, rateLimit } from "@/lib/rate-limit";
import { isDbConfigured } from "@/lib/mongodb";

export type LoginState = { error?: string };

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = loginSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { error: "Please enter a valid email and password." };
  if (!isDbConfigured()) return { error: "Sign-in is unavailable: the database is not configured." };
  try {
    const ip = await clientIpHash();
    const allowedIp = await rateLimit("login-ip", ip, 20, 15 * 60);
    const allowedAcct = await rateLimit("login-acct", parsed.data.email, 5, 15 * 60);
    if (!allowedIp || !allowedAcct) return { error: "Too many sign-in attempts. Please wait 15 minutes and try again." };
    const admin = await verifyCredentials(parsed.data.email, parsed.data.password);
    if (!admin) return { error: "Incorrect email or password." };
    await createSession(admin.id);
  } catch (err) {
    console.error("[auth] login failed", err instanceof Error ? err.message : err);
    return { error: "Sign-in failed. Please try again." };
  }
  redirect("/admin");
}

export async function logoutAction() {
  try {
    await destroySession();
  } catch (err) {
    console.error("[auth] logout failed", err instanceof Error ? err.message : err);
  }
  redirect("/admin/login");
}
