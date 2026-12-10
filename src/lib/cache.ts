/** Cache tags for public content. Admin mutations call updateTag() with these. */
export const tags = {
  page: (slug: string) => `page:${slug}`,
  services: "services",
  faqs: "faqs",
  settings: "settings",
} as const;
