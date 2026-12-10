import "server-only";
import { NextResponse } from "next/server";

export const MIN_FILL_MS = 2500;

export function json(status: number, body: Record<string, unknown>) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

/** Reject cross-site form posts: browsers always send Origin on POST fetches. */
export function isSameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** True when the payload looks automated (honeypot filled or submitted implausibly fast). */
export function looksLikeSpam(body: { website?: unknown; startedAt?: unknown }): boolean {
  if (typeof body.website === "string" && body.website.length > 0) return true;
  if (typeof body.startedAt !== "number") return true;
  const elapsed = Date.now() - body.startedAt;
  return elapsed < MIN_FILL_MS || elapsed > 1000 * 60 * 60 * 12;
}

export async function readJson(req: Request, maxBytes = 16_000): Promise<unknown | null> {
  const len = Number(req.headers.get("content-length") ?? 0);
  if (len > maxBytes) return null;
  const text = await req.text();
  if (text.length > maxBytes) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
