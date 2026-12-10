import { describe, expect, it } from "vitest";
import { appointmentSchema, contactSchema, isAllowedDate, serviceSchema, settingsSchema } from "@/lib/validations";
import { toISODate, sanitizeText, slugify } from "@/lib/utils";

const future = () => {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return toISODate(d);
};

const validAppt = {
  fullName: "Jane Example",
  email: "jane@example.com",
  phone: "(954) 555-0100",
  serviceId: "",
  preferredDate: future(),
  preferredTime: "Morning (8 AM - 12 PM)",
  relationship: "Son / Daughter",
  consent: true,
};

describe("appointmentSchema", () => {
  it("accepts a valid request", () => {
    expect(appointmentSchema.safeParse(validAppt).success).toBe(true);
  });
  it("rejects past dates, bad contacts and missing consent", () => {
    expect(appointmentSchema.safeParse({ ...validAppt, preferredDate: "2020-01-01" }).success).toBe(false);
    expect(appointmentSchema.safeParse({ ...validAppt, email: "nope" }).success).toBe(false);
    expect(appointmentSchema.safeParse({ ...validAppt, phone: "abc" }).success).toBe(false);
    expect(appointmentSchema.safeParse({ ...validAppt, phone: "12" }).success).toBe(false);
    expect(appointmentSchema.safeParse({ ...validAppt, consent: false }).success).toBe(false);
    expect(appointmentSchema.safeParse({ ...validAppt, preferredTime: "Midnight" }).success).toBe(false);
  });
  it("rejects a filled honeypot", () => {
    expect(appointmentSchema.safeParse({ ...validAppt, website: "http://spam" }).success).toBe(false);
  });
});

describe("isAllowedDate", () => {
  it("handles invalid calendar dates and far-future dates", () => {
    expect(isAllowedDate("2026-02-31")).toBe(false);
    expect(isAllowedDate("not-a-date")).toBe(false);
    const far = new Date();
    far.setFullYear(far.getFullYear() + 2);
    expect(isAllowedDate(toISODate(far))).toBe(false);
    expect(isAllowedDate(toISODate(new Date()))).toBe(true);
  });
});

describe("contactSchema", () => {
  const ok = { fullName: "Sam", email: "s@example.com", phone: "", subject: "Question", message: "Hello there, I have a question.", consent: true };
  it("accepts optional phone and strips angle brackets", () => {
    const r = contactSchema.safeParse({ ...ok, message: "<script>alert(1)</script> hello world" });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.message).not.toMatch(/[<>]/);
  });
  it("requires a message of reasonable length", () => {
    expect(contactSchema.safeParse({ ...ok, message: "hi" }).success).toBe(false);
  });
});

describe("serviceSchema / settingsSchema", () => {
  it("rejects external or traversal image paths", () => {
    const base = { title: "Test", slug: "", shortDescription: "Short text", description: "A longer description", icon: "heart", features: [], displayOrder: 0, isPublished: false };
    expect(serviceSchema.safeParse({ ...base, image: "/images/services/a.webp" }).success).toBe(true);
    expect(serviceSchema.safeParse({ ...base, image: "https://evil.example/a.png" }).success).toBe(false);
    expect(serviceSchema.safeParse({ ...base, image: "/images/../secret" }).success).toBe(false);
  });
  it("only accepts https social links and wa.me WhatsApp links", () => {
    const s = { businessName: "LEE", logo: "", phone: "(954) 635-8170", email: "a@b.co", whatsapp: "https://wa.me/19546358170", footerDescription: "", socialLinks: [], seo: { defaultTitle: "", defaultDescription: "", ogImage: "" } };
    expect(settingsSchema.safeParse(s).success).toBe(true);
    expect(settingsSchema.safeParse({ ...s, whatsapp: "javascript:alert(1)" }).success).toBe(false);
    expect(settingsSchema.safeParse({ ...s, socialLinks: [{ label: "X", url: "http://insecure.example" }] }).success).toBe(false);
  });
});

describe("utils", () => {
  it("slugify and sanitizeText", () => {
    expect(slugify("Meal Planning & Preparation")).toBe("meal-planning-preparation");
    expect(sanitizeText("  hi\u0000 <b>there</b> ")).toBe("hi bthere/b");
  });
});
