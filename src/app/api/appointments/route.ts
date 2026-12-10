import { after } from "next/server";
import { Types } from "mongoose";
import { appointmentSchema } from "@/lib/validations";
import { connectDB, isDbConfigured } from "@/lib/mongodb";
import { Appointment } from "@/models/Appointment";
import { Service } from "@/models/Service";
import { clientIpHash, rateLimit } from "@/lib/rate-limit";
import { notifyAdmin } from "@/lib/email";
import { isSameOrigin, json, looksLikeSpam, readJson } from "@/lib/submission";


export async function POST(req: Request) {
  if (!isSameOrigin(req)) return json(403, { error: "Request not allowed." });
  const body = await readJson(req);
  if (!body || typeof body !== "object") return json(400, { error: "Invalid request." });
  if (looksLikeSpam(body as Record<string, unknown>)) return json(200, { success: true }); // silently drop bots

  const parsed = appointmentSchema.safeParse(body);
  if (!parsed.success) return json(422, { error: parsed.error.issues[0]?.message ?? "Please check the form and try again." });
  if (!isDbConfigured()) return json(503, { error: "Online requests are temporarily unavailable. Please call us instead." });

  try {
    if (!(await rateLimit("appointment", await clientIpHash(), 5, 60 * 60))) {
      return json(429, { error: "Too many requests. Please wait a while or call us directly." });
    }
    await connectDB();
    const d = parsed.data;
    let serviceId: Types.ObjectId | null = null;
    let serviceTitle = "General consultation";
    if (d.serviceId && Types.ObjectId.isValid(d.serviceId)) {
      const svc = await Service.findOne({ _id: d.serviceId, isPublished: true }).select("title").lean();
      if (svc) {
        serviceId = svc._id as Types.ObjectId;
        serviceTitle = svc.title;
      }
    }
    await Appointment.create({
      fullName: d.fullName,
      email: d.email,
      phone: d.phone,
      serviceId,
      serviceTitle,
      preferredDate: d.preferredDate,
      preferredTime: d.preferredTime,
      relationship: d.relationship || "",
      consent: true,
      status: "pending",
    });
    after(() => notifyAdmin("appointment"));
    return json(201, { success: true });
  } catch (err) {
    console.error("[appointments] save failed", err instanceof Error ? err.message : err);
    return json(500, { error: "We could not send your request. Please try again or call us." });
  }
}
