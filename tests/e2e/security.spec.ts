import { test, expect } from "@playwright/test";

test("admin pages redirect to login when signed out", async ({ page }) => {
  for (const p of ["/admin", "/admin/appointments", "/admin/messages", "/admin/media"]) {
    await page.goto(p);
    await expect(page).toHaveURL(/\/admin\/login$/);
  }
});

test("upload API rejects unauthenticated requests", async ({ request, baseURL }) => {
  const res = await request.post("/api/upload", {
    headers: { origin: baseURL! },
    multipart: { folder: "pages", file: { name: "x.png", mimeType: "image/png", buffer: Buffer.from("x") } },
  });
  expect(res.status()).toBe(401);
});

test("upload serving rejects traversal and unknown files", async ({ request }) => {
  for (const p of [
    "/api/uploads/pages/..%2F..%2F.env.local",
    "/api/uploads/secret/0b3c3f0e-8c1a-4d55-9a8e-2b9d6f2f5a11.webp",
    "/api/uploads/pages/0b3c3f0e-8c1a-4d55-9a8e-2b9d6f2f5a11.webp",
    "/api/uploads/pages/evil.svg",
  ]) {
    const res = await request.get(p);
    expect(res.status(), p).toBe(404);
  }
});

test("public form APIs reject cross-site posts and invalid payloads", async ({ request, baseURL }) => {
  const cross = await request.post("/api/appointments", { headers: { origin: "https://evil.example" }, data: {} });
  expect(cross.status()).toBe(403);
  const bad = await request.post("/api/contact", {
    headers: { origin: baseURL! },
    data: { fullName: "x", email: "bad", subject: "", message: "", consent: true, startedAt: Date.now() - 10_000 },
  });
  expect(bad.status()).toBe(422);
});

test("robots and sitemap exclude admin", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /admin");
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).not.toContain("/admin");
  expect(sitemap).toContain("/book-appointment");
});
