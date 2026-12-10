import { after } from "next/server";
import { contactSchema } from "@/lib/validations";
import { connectDB, isDbConfigured } from "@/lib/mongodb";
import { ContactMessage } from "@/models/ContactMessage";
import { clientIpHash, rateLimit } from "@/lib/rate-limit";
import { notifyAdmin } from "@/lib/email";
import { isSameOrigin, json, looksLikeSpam, readJson } from "@/lib/submission";


export async function POST(req: Request) {
  if (!isSameOrigin(req)) return json(403, { error: "Request not allowed." });
  const body = await readJson(req);
  if (!body || typeof body !== "object") return json(400, { error: "Invalid request." });
  if (looksLikeSpam(body as Record<string, unknown>)) return json(200, { success: true });

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) return json(422, { error: parsed.error.issues[0]?.message ?? "Please check the form and try again." });
  if (!isDbConfigured()) return json(503, { error: "The contact form is temporarily unavailable. Please call or email us instead." });

  try {
    if (!(await rateLimit("contact", await clientIpHash(), 5, 60 * 60))) {
      return json(429, { error: "Too many messages. Please wait a while or call us directly." });
    }
    await connectDB();
    const d = parsed.data;
    await ContactMessage.create({
      fullName: d.fullName,
      email: d.email,
      phone: d.phone || "",
      subject: d.subject,
      message: d.message,
      consent: true,
    });
    after(() => notifyAdmin("contact"));
    return json(201, { success: true });
  } catch (err) {
    console.error("[contact] save failed", err instanceof Error ? err.message : err);
    return json(500, { error: "We could not send your message. Please try again or call us." });
  }
}
