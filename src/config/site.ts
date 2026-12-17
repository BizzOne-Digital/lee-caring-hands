/**
 * Centralized, verified business information.
 * Only facts supplied by the client belong here. Do not add addresses,
 * licenses, certifications, hours or statistics until the client confirms them.
 */
export const siteConfig = {
  businessName: "LEE Caring Hands For The Elderly",
  shortName: "LEE Caring Hands",
  owner: "Lourdie Moneus",
  phone: "(954) 635-8170",
  phoneHref: "tel:+19546358170",
  email: "L.moneus@yahoo.com",
  emailHref: "mailto:L.moneus@yahoo.com",
  whatsappHref: "https://wa.me/19546358170",
  tagline: "Serving Our Community with Compassionate Elder Care",
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  defaultDescription:
    "LEE Caring Hands For The Elderly offers compassionate, respectful, and personalized support that helps seniors live comfortably with dignity at home. Request an appointment today.",
} as const;

export const mainNav = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Services & Treatments", href: "/services" },
  { label: "Book Appointment", href: "/book-appointment" },
  { label: "Contact", href: "/contact" },
] as const;

export const preferredTimes = [
  "Morning (8 AM - 12 PM)",
  "Afternoon (12 PM - 4 PM)",
  "Evening (4 PM - 7 PM)",
  "Flexible / Any time",
] as const;

export const relationships = [
  "Self",
  "Son / Daughter",
  "Spouse / Partner",
  "Other family member",
  "Friend",
  "Professional / Case manager",
  "Other",
] as const;

export const appointmentStatuses = ["pending", "contacted", "confirmed", "completed", "cancelled"] as const;
export type AppointmentStatus = (typeof appointmentStatuses)[number];

export const uploadFolders = ["products", "gallery", "pages", "misc"] as const;
/** Folders exposed in this project's admin UI (products is kept in the whitelist for reuse only). */
export const visibleUploadFolders = ["pages", "gallery", "misc"] as const;
export type UploadFolder = (typeof uploadFolders)[number];

export const serviceIcons = ["bed", "pill", "utensils", "users", "home", "heart", "shield", "hand-heart", "sparkles", "car", "moon", "footprints"] as const;
export type ServiceIcon = (typeof serviceIcons)[number];
