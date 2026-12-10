/**
 * Editable page content registry.
 * Each page lists the fields the admin can edit, with default copy.
 * Stored overrides live in MongoDB (PageContent.sections) and are merged over these defaults.
 */
export type FieldType = "text" | "textarea" | "image";
export interface FieldDef {
  key: string;
  label: string;
  type: FieldType;
  default: string;
  group: string;
}

export const pageSlugs = ["home", "about", "services", "book-appointment", "contact", "global"] as const;
export type PageSlug = (typeof pageSlugs)[number];

const f = (group: string, key: string, label: string, type: FieldType, def: string): FieldDef => ({
  key,
  label,
  type,
  default: def,
  group,
});

export const pageRegistry: Record<PageSlug, { title: string; seoTitle: string; seoDescription: string; fields: FieldDef[] }> = {
  home: {
    title: "Home",
    seoTitle: "Compassionate Elderly Care at Home",
    seoDescription:
      "LEE Caring Hands For The Elderly provides compassionate, respectful, and personalized support for seniors. Request an appointment to discuss your loved one's care needs.",
    fields: [
      f("Hero", "heroEyebrow", "Eyebrow label", "text", "Compassionate • Reliable • Professional"),
      f("Hero", "heroTitle", "Heading (first lines)", "text", "Compassionate Care for a Healthier,"),
      f("Hero", "heroHighlight", "Heading highlight (red italic)", "text", "Happier Tomorrow"),
      f(
        "Hero",
        "heroDescription",
        "Description",
        "textarea",
        "At LEE Caring Hands For The Elderly, we believe every senior deserves compassionate, respectful, and personalized support. Our goal is to help older adults live comfortably and maintain their dignity and independence."
      ),
      f("Hero", "heroPrimaryCta", "Primary button label", "text", "Book an Appointment"),
      f("Hero", "heroImage", "Desktop hero image", "image", "/images/hero/hero-desktop.webp"),
      f("Hero", "heroImageMobile", "Mobile hero image", "image", "/images/hero/hero-mobile.webp"),
      f("About preview", "aboutLabel", "Section label", "text", "About Us"),
      f("About preview", "aboutTitle", "Heading", "text", "Caring Hands,"),
      f("About preview", "aboutHighlight", "Heading highlight", "text", "Caring Hearts"),
      f(
        "About preview",
        "aboutText",
        "Description",
        "textarea",
        "LEE Caring Hands For The Elderly is committed to promoting comfort, dignity, and well-being for older adults. We understand that every individual has unique needs, and we believe care should always begin with compassion and respect."
      ),
      f("About preview", "aboutImage", "Image", "image", "/images/about/home-about.webp"),
      f("Services", "servicesTitle", "Heading", "text", "Compassionate Support for Everyday Living"),
      f(
        "Services",
        "servicesText",
        "Description",
        "textarea",
        "Discover personalized care options designed around the needs of seniors and their families."
      ),
      f("Why choose us", "whyTitle", "Heading", "text", "Because Your Loved Ones Deserve Compassionate Care"),
      f(
        "Why choose us",
        "whyText",
        "Description",
        "textarea",
        "Choosing support for someone you love is a personal decision. We take the time to listen, understand what matters most, and approach every conversation with patience and respect."
      ),
      f("Why choose us", "whyImage", "Image", "image", "/images/about/why-choose-us.webp"),
      f("How it works", "stepsTitle", "Heading", "text", "Getting Started Is Simple"),
      f("FAQ", "faqTitle", "Heading", "text", "Frequently Asked Questions"),
    ],
  },
  about: {
    title: "About Us",
    seoTitle: "About Us",
    seoDescription:
      "Learn about LEE Caring Hands For The Elderly and our compassionate approach to supporting seniors with dignity, comfort, and respect.",
    fields: [
      f("Banner", "bannerImage", "Banner image", "image", "/images/banners/about-banner.webp"),
      f("Banner", "bannerText", "Banner subheading", "text", "Compassionate support built on dignity, comfort, and respect."),
      f("Our story", "storyTitle", "Heading", "text", "Care That Comes From the"),
      f("Our story", "storyHighlight", "Heading highlight", "text", "Heart"),
      f(
        "Our story",
        "storyText",
        "Paragraph 1",
        "textarea",
        "LEE Caring Hands For The Elderly was created with a simple belief: older adults deserve to be treated with warmth, patience, and genuine respect. Every person has a life story, routines they value, and preferences that make them feel at home."
      ),
      f(
        "Our story",
        "storyText2",
        "Paragraph 2",
        "textarea",
        "We focus on listening first. By understanding what matters to each senior and their family, we can discuss support options that promote comfort, dignity, and peace of mind."
      ),
      f("Our story", "storyImage", "Image", "image", "/images/about/story.webp"),
      f(
        "Mission & vision",
        "mission",
        "Our mission",
        "textarea",
        "To promote dignity, comfort, and well-being through compassionate support for older adults."
      ),
      f("Mission & vision", "vision", "Our vision", "textarea", "A community where every senior feels valued, respected, and supported."),
      f("Our approach", "approachTitle", "Heading", "text", "Our Approach to Care"),
      f(
        "Our approach",
        "approachText",
        "Description",
        "textarea",
        "Good support starts with a conversation. We listen to seniors and their families, learn about daily routines and preferences, and talk openly about which options may be suitable."
      ),
      f("Our approach", "approachImage", "Image", "image", "/images/about/approach.webp"),
    ],
  },
  services: {
    title: "Services & Treatments",
    seoTitle: "Services & Treatments",
    seoDescription:
      "Explore compassionate elderly support options including personal care assistance, medication reminders, meal preparation, companionship, and daily living support.",
    fields: [
      f("Banner", "bannerImage", "Banner image", "image", "/images/banners/services-banner.webp"),
      f("Banner", "bannerTitle", "Heading", "text", "Services & Treatments"),
      f("Banner", "bannerText", "Subheading", "text", "Explore compassionate support options designed around individual needs."),
      f(
        "Intro",
        "introText",
        "Introduction",
        "textarea",
        "Every senior is different. The options below describe the general kinds of everyday support we can discuss with you. Availability is confirmed individually during your consultation."
      ),
    ],
  },
  "book-appointment": {
    title: "Book Appointment",
    seoTitle: "Book an Appointment",
    seoDescription:
      "Request an introductory appointment with LEE Caring Hands For The Elderly to discuss your loved one's care needs. Our team will contact you to confirm availability.",
    fields: [
      f("Intro", "title", "Heading", "text", "Let’s Discuss Your Care Needs"),
      f(
        "Intro",
        "text",
        "Instructions",
        "textarea",
        "Fill in the short form and choose a preferred date and time. This is a request, not a confirmed booking. Our team will reach out to confirm availability and the next steps."
      ),
      f("Intro", "image", "Side image", "image", "/images/appointment/appointment.webp"),
    ],
  },
  contact: {
    title: "Contact",
    seoTitle: "Contact Us",
    seoDescription:
      "Contact LEE Caring Hands For The Elderly by phone, email, or WhatsApp. We are here to answer your questions about elderly care support.",
    fields: [
      f("Banner", "bannerImage", "Banner image", "image", "/images/banners/contact-banner.webp"),
      f("Banner", "bannerTitle", "Heading", "text", "We're Here to Help"),
      f(
        "Banner",
        "bannerText",
        "Subheading",
        "text",
        "Reach out with any question about care for yourself or a loved one."
      ),
    ],
  },
  global: {
    title: "Global (CTA & Footer)",
    seoTitle: "",
    seoDescription: "",
    fields: [
      f("CTA banner", "ctaTitle", "Heading", "text", "Book Your Appointment Today"),
      f(
        "CTA banner",
        "ctaText",
        "Description",
        "textarea",
        "Let us help you or your loved one receive the care, support, and attention they deserve."
      ),
      f("CTA banner", "ctaButton", "Button label", "text", "Book Appointment"),
    ],
  },
};

export type PageContentMap = Record<string, string>;

export function defaultContent(slug: PageSlug): PageContentMap {
  return Object.fromEntries(pageRegistry[slug].fields.map((fd) => [fd.key, fd.default]));
}

export interface DefaultService {
  title: string;
  slug: string;
  icon: string;
  shortDescription: string;
  description: string;
  image: string;
  features: string[];
}

export const defaultServices: DefaultService[] = [
  {
    title: "Personal Care Assistance",
    slug: "personal-care-assistance",
    icon: "bed",
    shortDescription: "Gentle help with everyday personal routines, delivered with comfort and dignity.",
    description:
      "General support with everyday personal routines, comfort, and dignity, subject to confirmed service availability. We take time to understand preferences so routines feel familiar and respectful.",
    image: "/images/services/personal-care.webp",
    features: ["Support with daily personal routines", "Respect for privacy and preferences", "Patient, unhurried assistance"],
  },
  {
    title: "Medication Reminders",
    slug: "medication-reminders",
    icon: "pill",
    shortDescription: "Friendly reminders that help seniors keep to their established routines.",
    description:
      "General reminders for established medication routines where appropriate and authorized. This is a reminder service only and does not include prescribing, administering medication, or clinical treatment.",
    image: "/images/services/medication-reminders.webp",
    features: ["Reminders for existing routines", "Consistent daily check-ins", "Coordination with family preferences"],
  },
  {
    title: "Meal Planning & Preparation",
    slug: "meal-planning-preparation",
    icon: "utensils",
    shortDescription: "Help with everyday meal routines and preparing food at home.",
    description:
      "Support with everyday meal routines and food preparation, subject to individual needs and preferences discussed with the senior and their family.",
    image: "/images/services/meal-preparation.webp",
    features: ["Help planning everyday meals", "Food preparation at home", "Respect for personal tastes"],
  },
  {
    title: "Companionship & Social Support",
    slug: "companionship-social-support",
    icon: "users",
    shortDescription: "Meaningful conversation, connection, and friendly company.",
    description:
      "Meaningful conversation, social interaction, and companionship that help seniors feel connected, heard, and valued.",
    image: "/images/services/companionship.webp",
    features: ["Friendly conversation", "Shared activities and hobbies", "Encouraging social connection"],
  },
  {
    title: "Daily Living Support",
    slug: "daily-living-support",
    icon: "home",
    shortDescription: "General assistance with everyday activities around the home.",
    description: "General assistance with everyday activities and routines that help seniors remain comfortable at home.",
    image: "/images/services/daily-living.webp",
    features: ["Help with everyday tasks", "Support with household routines", "Encouraging independence"],
  },
];

export const defaultFaqs = [
  {
    question: "How do I request an appointment?",
    answer:
      "Use the Book Appointment page to send a request with your preferred date and time, or call us directly. A request is not a confirmed appointment; our team will contact you to confirm availability.",
  },
  {
    question: "What types of elderly care support are available?",
    answer:
      "We discuss everyday support such as personal care assistance, medication reminders, meal preparation, companionship, and daily living support. Availability is confirmed individually during your consultation.",
  },
  {
    question: "Can I discuss care options for a family member?",
    answer:
      "Yes. Many requests come from sons, daughters, spouses, and other relatives. You are welcome to reach out on behalf of a loved one, ideally with their knowledge and involvement.",
  },
  {
    question: "How can I contact your team?",
    answer:
      "You can call us, send an email, message us on WhatsApp, or use the contact form. Please do not send private medical information through the website.",
  },
  {
    question: "Can I request a preferred appointment date?",
    answer:
      "Yes. Choose a preferred date and time of day when you submit your request. We will do our best to accommodate it and will contact you to confirm.",
  },
];
