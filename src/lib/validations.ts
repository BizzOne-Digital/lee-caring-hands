import { z } from "zod";
import { preferredTimes, relationships, appointmentStatuses, serviceIcons } from "@/config/site";
import { sanitizeText, toISODate } from "@/lib/utils";

const clean = (max: number, min = 1, label = "This field") =>
  z
    .string()
    .trim()
    .min(min, `${label} is required`)
    .max(max, `${label} must be ${max} characters or fewer`)
    .transform(sanitizeText);

export const phoneSchema = z
  .string()
  .trim()
  .min(7, "Please enter a valid phone number")
  .max(25, "Please enter a valid phone number")
  .regex(/^[+()\-.\s\d]+$/, "Please enter a valid phone number")
  .refine((v) => v.replace(/\D/g, "").length >= 7 && v.replace(/\D/g, "").length <= 15, "Please enter a valid phone number");

const emailSchema = z.string().trim().toLowerCase().max(200).email("Please enter a valid email address");
/** Business email keeps the owner's capitalization for display. */
const displayEmailSchema = z.string().trim().max(200).email("Please enter a valid email address");

/** Date must be today or later (one-day tolerance for timezones) and within one year. */
export function isAllowedDate(value: string, now = new Date()): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T12:00:00`);
  if (Number.isNaN(d.getTime()) || toISODate(d) !== value) return false;
  const min = new Date(now);
  min.setDate(min.getDate() - 1);
  const max = new Date(now);
  max.setFullYear(max.getFullYear() + 1);
  return value >= toISODate(min) && value <= toISODate(max);
}

const antiSpam = {
  website: z.string().max(0, "Spam detected").optional().or(z.literal("")), // honeypot
  startedAt: z.number().int().optional(),
};

export const appointmentSchema = z.object({
  fullName: clean(100, 2, "Full name"),
  email: emailSchema,
  phone: phoneSchema,
  serviceId: z.string().trim().max(40).optional().or(z.literal("")),
  preferredDate: z.string().refine((v) => isAllowedDate(v), "Please choose today or a future date"),
  preferredTime: z.enum(preferredTimes, { message: "Please choose a preferred time" }),
  relationship: z.enum(relationships).optional().or(z.literal("")),
  consent: z.literal(true, { message: "Please confirm your consent to be contacted" }),
  ...antiSpam,
});
export type AppointmentInput = z.input<typeof appointmentSchema>;

export const contactSchema = z.object({
  fullName: clean(100, 2, "Full name"),
  email: emailSchema,
  phone: z.union([z.literal(""), phoneSchema]).optional(),
  subject: clean(150, 2, "Subject"),
  message: clean(3000, 10, "Message"),
  consent: z.literal(true, { message: "Please confirm your consent to be contacted" }),
  ...antiSpam,
});
export type ContactInput = z.input<typeof contactSchema>;

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required").max(200),
});

export const imageUrlSchema = z
  .string()
  .trim()
  .max(300)
  .refine((v) => v === "" || /^\/(images|api\/uploads)\/[\w\-./]+$/.test(v) && !v.includes(".."), "Invalid image path");

export const serviceSchema = z.object({
  title: clean(120, 2, "Title"),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug may only contain lowercase letters, numbers and hyphens")
    .optional()
    .or(z.literal("")),
  shortDescription: clean(300, 5, "Short description"),
  description: clean(3000, 10, "Description"),
  image: imageUrlSchema,
  icon: z.enum(serviceIcons),
  features: z.array(clean(150, 1, "Feature")).max(12),
  displayOrder: z.coerce.number().int().min(0).max(999),
  isPublished: z.boolean(),
});
export type ServiceInput = z.input<typeof serviceSchema>;

export const faqSchema = z.object({
  question: clean(250, 5, "Question"),
  answer: clean(2000, 5, "Answer"),
  displayOrder: z.coerce.number().int().min(0).max(999),
  isPublished: z.boolean(),
});

export const statusSchema = z.enum(appointmentStatuses);

export const settingsSchema = z.object({
  businessName: clean(120, 2, "Business name"),
  logo: imageUrlSchema,
  phone: phoneSchema,
  email: displayEmailSchema,
  whatsapp: z.string().trim().max(200).refine((v) => v === "" || /^https:\/\/wa\.me\/\d{6,15}$/.test(v), "Use the format https://wa.me/15551234567"),
  footerDescription: clean(600, 0, "Footer description"),
  socialLinks: z
    .array(z.object({ label: clean(40, 1, "Label"), url: z.string().trim().url().max(300).refine((u) => u.startsWith("https://"), "Links must use https") }))
    .max(8),
  seo: z.object({
    defaultTitle: clean(120, 0, "Default title"),
    defaultDescription: clean(300, 0, "Default description"),
    ogImage: imageUrlSchema,
  }),
});
export type SettingsInput = z.input<typeof settingsSchema>;
