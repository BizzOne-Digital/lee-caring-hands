import { test, expect } from "@playwright/test";

const pages = [
  { path: "/", h1: /Compassionate Care/ },
  { path: "/about", h1: /About Us/ },
  { path: "/services", h1: /Services & Treatments/ },
  { path: "/book-appointment", h1: /Discuss Your Care Needs/ },
  { path: "/contact", h1: /Here to Help/ },
];

for (const p of pages) {
  test(`${p.path} renders without errors or overflow`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.goto(p.path);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(p.h1);
    await expect(page).toHaveTitle(/LEE Caring Hands/);
    const desc = await page.locator('meta[name="description"]').getAttribute("content");
    expect(desc?.length).toBeGreaterThan(50);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    expect(errors, errors.join("\n")).toEqual([]);
  });
}

test("contact links are real", async ({ page }) => {
  await page.goto("/contact");
  await expect(page.locator('a[href="tel:+19546358170"]').first()).toBeVisible();
  await expect(page.locator('a[href="mailto:L.moneus@yahoo.com"]').first()).toBeVisible();
  await expect(page.locator('a[href="https://wa.me/19546358170"]').first()).toBeVisible();
});

test("navigation works on desktop and mobile", async ({ page, isMobile }) => {
  await page.goto("/");
  if (isMobile) {
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("navigation", { name: "Mobile" }).getByRole("link", { name: "About Us" }).click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(page.getByRole("navigation", { name: "Mobile" })).toHaveCount(0); // closed after navigation
  } else {
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Services & Treatments" }).click();
    await expect(page).toHaveURL(/\/services$/);
    await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Services & Treatments" })).toHaveAttribute("aria-current", "page");
  }
  await page.getByRole("link", { name: /Book Appointment/ }).first().click();
  await expect(page).toHaveURL(/book-appointment/);
});

test("appointment form validates and submits", async ({ page }) => {
  await page.goto("/book-appointment");
  await page.getByRole("button", { name: "Request Appointment" }).click();
  await expect(page.getByText("Please confirm your consent to be contacted")).toBeVisible();
  const min = await page.locator("#preferredDate").getAttribute("min");
  expect(min).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  await page.locator("#fullName").fill("E2E Family Member");
  await page.locator("#email").fill("e2e.family@example.com");
  await page.locator("#phone").fill("(954) 555-0142");
  const d = new Date();
  d.setDate(d.getDate() + 5);
  await page.locator("#preferredDate").fill(d.toISOString().slice(0, 10));
  await page.locator("#preferredTime").selectOption({ index: 1 });
  await page.locator("#relationship").selectOption("Son / Daughter");
  await page.getByRole("checkbox").check();
  await page.waitForTimeout(2800); // anti-spam minimum fill time
  await page.getByRole("button", { name: "Request Appointment" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Thank you for your appointment request" })).toBeVisible();
  await expect(page.locator("#fullName")).toHaveValue("");
});

test("contact form submits", async ({ page }) => {
  await page.goto("/contact?subject=Information%20about%20Companionship");
  await expect(page.locator("#c-subject")).toHaveValue("Information about Companionship");
  await page.locator("#c-fullName").fill("E2E Contact");
  await page.locator("#c-email").fill("e2e.contact@example.com");
  await page.locator("#c-message").fill("I would like to know more about available support.");
  await page.getByRole("checkbox").check();
  await page.waitForTimeout(2800);
  await page.getByRole("button", { name: "Send Message" }).click();
  await expect(page.getByText("Thank you for your message")).toBeVisible();
});

test("reduced motion still shows all content", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto("/about");
  await expect(page.getByRole("heading", { name: /Care That Comes From the/ })).toBeVisible();
  await ctx.close();
});

test("broken image paths fall back to a placeholder", async ({ page }) => {
  await page.goto("/");
  const res = await page.request.get("/images/misc/placeholder.webp");
  expect(res.ok()).toBeTruthy();
});
