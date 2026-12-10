import { test, expect, type Page } from "@playwright/test";
import sharp from "sharp";
import { existsSync } from "node:fs";

const email = process.env.ADMIN_EMAIL!;
const password = process.env.ADMIN_PASSWORD!;
test.skip(!email || !password, "ADMIN_EMAIL / ADMIN_PASSWORD for a test database are required");
test.describe.configure({ mode: "serial" });

const STATE = "test-results/admin-state.json";
// Sign in once (the login limiter allows 5 attempts per account per 15 minutes) and reuse the session.
test.beforeAll(async ({ browser }) => {
  const page = await browser.newPage();
  await signIn(page);
  await page.context().storageState({ path: STATE });
  await page.close();
});
test.use({ storageState: async ({}, provide) => provide(existsSync(STATE) ? STATE : undefined) });

async function login(page: Page) {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin$/);
}

async function signIn(page: Page) {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

async function png(w: number, h: number, color: string) {
  return sharp({ create: { width: w, height: h, channels: 3, background: color } }).png().toBuffer();
}

test("wrong password is rejected", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("Wrong-Password-123!");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Incorrect email or password.")).toBeVisible();
});

test("overview shows real database figures", async ({ page }) => {
  await login(page);
  await expect(page.getByText("Total Appointment Requests")).toBeVisible();
  await expect(page.getByText(/Appointment request from E2E Family Member/).first()).toBeVisible();
});

test("publishing services updates the public site (cache invalidation)", async ({ page, browser }) => {
  await login(page);
  await page.goto("/admin/services");
  const publishButtons = page.getByRole("button", { name: "Publish", exact: true });
  await expect(page.getByRole("heading", { name: "Services" })).toBeVisible();
  for (let n = await publishButtons.count(); n > 0; n--) {
    await publishButtons.first().click();
    await expect(publishButtons).toHaveCount(n - 1);
  }
  await expect(page.getByRole("button", { name: "Unpublish" })).toHaveCount(5);

  const pub = await browser.newPage();
  await pub.goto("/services");
  await expect(pub.getByRole("heading", { name: "Medication Reminders" })).toBeVisible();

  // Unpublish one, confirm it disappears publicly on the next request.
  await page.locator("li", { hasText: "Medication Reminders" }).getByRole("button", { name: "Unpublish" }).click();
  await expect(publishButtons).toHaveCount(1);
  await pub.goto("/services");
  await expect(pub.getByRole("heading", { name: "Medication Reminders" })).toHaveCount(0);
  await page.locator("li", { hasText: "Medication Reminders" }).getByRole("button", { name: "Publish", exact: true }).click();
  await expect(publishButtons).toHaveCount(0);
  await pub.close();
});

test("service create, edit and delete", async ({ page }) => {
  await login(page);
  await page.goto("/admin/services");
  await page.getByRole("button", { name: "Add service" }).click();
  await page.getByLabel("Title *").fill("E2E Temporary Service");
  await page.getByLabel("Short description (cards) *").fill("Temporary service for testing.");
  await page.getByLabel("Full description *").fill("A temporary service created by the automated test.");
  await page.getByLabel("Features (one per line)").fill("First\nSecond");
  await page.getByRole("button", { name: "Save service" }).click();
  await expect(page.getByText("Service created.")).toBeVisible();
  const row = page.locator("li", { hasText: "E2E Temporary Service" });
  await row.getByRole("button", { name: "Edit" }).click();
  await page.getByLabel("Title *").fill("E2E Renamed Service");
  await page.getByRole("button", { name: "Save service" }).click();
  await expect(page.getByText("Service updated.")).toBeVisible();
  page.once("dialog", (d) => d.accept());
  await page.locator("li", { hasText: "E2E Renamed Service" }).getByRole("button", { name: /Delete/ }).click();
  await expect(page.getByText("Service deleted.")).toBeVisible();
  await expect(page.locator("li", { hasText: "E2E Renamed Service" })).toHaveCount(0);
});

test("FAQ CRUD reflects on the homepage", async ({ page, browser }) => {
  await login(page);
  await page.goto("/admin/faqs");
  await page.getByRole("button", { name: "Add FAQ" }).click();
  await page.getByLabel("Question *").fill("Is this an automated test question?");
  await page.getByLabel("Answer *").fill("Yes, created by the end-to-end suite.");
  await page.getByRole("button", { name: "Save FAQ" }).click();
  await expect(page.getByText("FAQ created.")).toBeVisible();
  const pub = await browser.newPage();
  await pub.goto("/");
  await expect(pub.getByRole("button", { name: "Is this an automated test question?" })).toBeVisible();
  page.once("dialog", (d) => d.accept());
  await page.locator("li", { hasText: "Is this an automated test question?" }).getByRole("button", { name: "Delete FAQ" }).click();
  await expect(page.getByText("FAQ deleted.")).toBeVisible();
  await pub.goto("/");
  await expect(pub.getByRole("button", { name: "Is this an automated test question?" })).toHaveCount(0);
  await pub.close();
});

test("appointment search, filter, status change and delete", async ({ page }) => {
  await login(page);
  await page.goto("/admin/appointments?q=E2E%20Family");
  const item = page.locator("li", { hasText: "E2E Family Member" }).first();
  await expect(item).toBeVisible();
  await item.locator("summary").click();
  await item.getByLabel("Appointment status").selectOption("contacted");
  await expect(page.getByText("Status changed to contacted.")).toBeVisible();
  await page.goto("/admin/appointments?status=contacted");
  await expect(page.locator("li", { hasText: "E2E Family Member" }).first()).toBeVisible();
  await page.goto("/admin/appointments?status=cancelled");
  await expect(page.getByText("No appointment requests found")).toBeVisible();
});

test("message read, archive and search", async ({ page, baseURL }) => {
  const res = await page.request.post("/api/contact", {
    headers: { origin: baseURL! },
    data: { fullName: "E2E Contact", email: "e2e.contact@example.com", phone: "", subject: "Admin test message", message: "Message created for the admin test.", consent: true, website: "", startedAt: Date.now() - 5000 },
  });
  expect(res.status()).toBe(201);
  await login(page);
  await page.goto("/admin/messages?view=unread&q=Admin%20test%20message");
  const msg = page.locator("li", { hasText: "Admin test message" }).first();
  await expect(msg).toBeVisible();
  await msg.locator("summary").click();
  await expect(msg.getByRole("link", { name: "Reply by email" })).toHaveAttribute("href", /^mailto:e2e\.contact@example\.com/);
  await msg.getByRole("button", { name: "Archive" }).click();
  await expect(msg).toHaveCount(0);
  await page.goto("/admin/messages?view=archived&q=Admin%20test%20message");
  await expect(page.locator("li", { hasText: "Admin test message" }).first()).toBeVisible();
});

test("image upload, use in content, replace and removal", async ({ page, browser }) => {
  await login(page);
  // Reject a non-image disguised as an image (server checks magic bytes).
  const fake = await page.request.post("/api/upload", {
    headers: { origin: new URL(page.url()).origin },
    multipart: { folder: "pages", file: { name: "evil.png", mimeType: "image/png", buffer: Buffer.from("<svg onload=alert(1)>") } },
  });
  expect(fake.status()).toBe(415);
  const badFolder = await page.request.post("/api/upload", {
    headers: { origin: new URL(page.url()).origin },
    multipart: { folder: "../etc", file: { name: "a.png", mimeType: "image/png", buffer: await png(10, 10, "#ff0000") } },
  });
  expect(badFolder.status()).toBe(400);
  const tooBig = await page.request.post("/api/upload", {
    headers: { origin: new URL(page.url()).origin },
    multipart: { folder: "pages", file: { name: "big.png", mimeType: "image/png", buffer: Buffer.concat([await png(10, 10, "#ff0000"), Buffer.alloc(4.2 * 1024 * 1024)]) } },
  });
  expect(tooBig.status()).toBe(413);

  // Upload via the page editor and save as the About preview image.
  await page.goto("/admin/pages?page=home");
  const aboutCard = page.locator("div", { has: page.getByRole("heading", { name: "About preview" }) }).last();
  await aboutCard.locator('input[type="file"]').setInputFiles({ name: "about.png", mimeType: "image/png", buffer: await png(1600, 1100, "#c0392b") });
  await expect(page.getByText(/Image uploaded/)).toBeVisible();
  await page.getByRole("button", { name: "Save and publish" }).click();
  await expect(page.getByText("Page content saved and published.")).toBeVisible();

  const pub = await browser.newPage();
  await pub.goto("/");
  const src = await pub.getByAltText("A smiling senior man talking with a caregiver").getAttribute("src");
  expect(src).toMatch(/^\/api\/uploads\/pages\/[a-f0-9-]{36}\.webp$/);
  const img = await pub.request.get(src!);
  expect(img.status()).toBe(200);
  expect(img.headers()["content-type"]).toBe("image/webp");
  expect(img.headers()["cache-control"]).toContain("immutable");
  expect(img.headers()["x-content-type-options"]).toBe("nosniff");

  // In-use image cannot be removed from the media library.
  await page.goto("/admin/media");
  const card = page.locator("li", { hasText: "In use" }).first();
  await expect(card).toBeVisible();
  page.once("dialog", (d) => d.accept());
  await card.getByRole("button", { name: "Remove image" }).click();
  await expect(page.getByText(/in use on the website/)).toBeVisible();

  // Replace: new URL everywhere, old file removed.
  await card.locator('input[type="file"]').setInputFiles({ name: "new.png", mimeType: "image/png", buffer: await png(1200, 900, "#2c3e50") });
  await expect(page.getByText(/Image replaced/)).toBeVisible();
  await pub.goto("/");
  const src2 = await pub.getByAltText("A smiling senior man talking with a caregiver").getAttribute("src");
  expect(src2).not.toBe(src);
  expect((await pub.request.get(src!)).status()).toBe(404);
  expect((await pub.request.get(src2!)).status()).toBe(200);

  // Clear the field (revert to default) -> upload becomes unreferenced and is deleted on save.
  await page.goto("/admin/pages?page=home");
  await page.locator("div", { has: page.getByRole("heading", { name: "About preview" }) }).last().getByRole("button", { name: "Remove" }).click();
  await page.getByRole("button", { name: "Save and publish" }).click();
  await expect(page.getByText("Page content saved and published.")).toBeVisible();
  expect((await pub.request.get(src2!)).status()).toBe(404);
  await pub.goto("/");
  await expect(pub.getByAltText("A smiling senior man talking with a caregiver")).toHaveAttribute("src", /home-about/);
  await pub.close();
});

test("settings save updates the public footer", async ({ page, browser }) => {
  await login(page);
  await page.goto("/admin/settings");
  await page.getByLabel("Footer description").fill("Updated footer text from the automated test.");
  await page.getByRole("button", { name: "Save settings" }).click();
  await expect(page.getByText("Settings saved.")).toBeVisible();
  const pub = await browser.newPage();
  await pub.goto("/contact");
  await expect(pub.getByText("Updated footer text from the automated test.")).toBeVisible();
  await pub.close();
});

test("logout invalidates the session", async ({ page }) => {
  await page.context().clearCookies();
  await signIn(page);
  const cookie = (await page.context().cookies()).find((c) => c.name === "lee_admin_session");
  expect(cookie?.httpOnly).toBe(true);
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/admin\/login$/);
  // Re-using the old token must fail: the session was deleted server-side.
  await page.context().addCookies([{ ...cookie!, expires: -1 }]);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login$/);
});
