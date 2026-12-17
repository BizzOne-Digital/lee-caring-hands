# LEE Caring Hands For The Elderly — Website and Admin Dashboard

Production website for **LEE Caring Hands For The Elderly** with appointment requests, contact messages, and a secure admin dashboard for content, services, FAQs, media, and settings.

- **Stack:** Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS 4, MongoDB Atlas + Mongoose 9, Framer Motion, React Hook Form + Zod, Sonner, Lucide icons.
- **Hosting:** Vercel. **Database:** MongoDB Atlas. Uploaded images are stored in MongoDB (they persist across redeployments).

---

## 1. Quick start (local)

```bash
npm install
cp .env.example .env.local      # fill in MONGODB_URI, AUTH_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm run seed                    # page content, FAQs, settings, and DRAFT services (idempotent)
npm run create-admin -- --name "Lourdie Moneus"
# then delete ADMIN_PASSWORD from .env.local
npm run dev                     # http://localhost:3000, admin at /admin/login
```

Without `MONGODB_URI` the public site still renders using the built-in default content; forms show a "please call us" message and the admin is unavailable.

| Script | Purpose |
|---|---|
| `npm run dev` / `build` / `start` | Develop, build, run production |
| `npm run lint` / `typecheck` | ESLint, TypeScript |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | Browser tests (Playwright) against a running server and a **test** database |
| `npm run seed` | Idempotent seed (insert-only). Confirmed services are created published |
| `npm run sync-services` | Applies the confirmed service list in `src/config/content.ts` to an existing database (updates, publishes, unpublishes others) |
| `npm run create-admin` | Creates an admin from `ADMIN_EMAIL` / `ADMIN_PASSWORD`. `--reset` changes the password and signs out all sessions |
| `npm run images:placeholders` | Regenerates the branded placeholder artwork in `public/images` |

## 2. Environment variables

| Variable | Required | Notes |
|---|---|---|
| `MONGODB_URI` | Yes | Atlas connection string including the database name |
| `AUTH_SECRET` | Yes | Random 32+ bytes (`openssl rand -base64 32`). Used to hash rate-limit identifiers |
| `NEXT_PUBLIC_SITE_URL` | Production | e.g. `https://www.yourdomain.com`. Enables canonical URLs, sitemap and OG absolute URLs |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Setup only | Used by `create-admin` only. Password needs 12+ chars, mixed case, number, symbol. Remove afterwards |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `FROM_EMAIL`, `ADMIN_NOTIFICATION_EMAIL` | Optional | New-submission notifications. Emails contain no personal details, only a link to the dashboard |

Never commit `.env.local`. It is git-ignored.

## 3. Deploying to Vercel

1. **MongoDB Atlas:** create a cluster and a database user with read/write on one database. Under *Network Access* allow Vercel (Atlas "Allow access from anywhere" `0.0.0.0/0` is the common choice for Vercel's dynamic IPs; use a strong password).
2. **Vercel:** import the repository. Framework preset: Next.js. Add every variable from section 2 for *Production* (and *Preview* if used).
3. **Seed and create admin** from your machine, pointing `.env.local` at the production database: `npm run seed`, then `npm run create-admin`. Remove `ADMIN_PASSWORD` afterwards.
4. **Domain:** add it in Vercel, then set `NEXT_PUBLIC_SITE_URL` and redeploy.
5. **Check:** visit `/`, submit a test appointment, sign in at `/admin/login`, confirm the request appears, then delete it.

## 4. How it works

### Pages
`/`, `/about`, `/services`, `/book-appointment`, `/contact` (route group `src/app/(website)`). Admin under `/admin` (route group `(protected)` for signed-in pages).

### Content and caching
- Public reads live in `src/lib/data.ts` and use `'use cache'` + `cacheTag` + `cacheLife('days')`. Tags: `page:<slug>`, `services`, `faqs`, `settings`.
- Admin changes are Server Actions (`src/actions/admin.ts`) that call `updateTag()` so the **next public request gets fresh content immediately** (no stale-while-revalidate for edits).
- Editable fields are declared in `src/config/content.ts` (`pageRegistry`). Add a field there and it appears in *Admin > Page Content* automatically.
- Admin pages, appointments and messages are never cached (request-time, behind the session check).

### Security
- Database-backed sessions: random 256-bit token in an `HttpOnly`, `SameSite=Lax`, `Secure` (production) cookie; only its SHA-256 hash is stored, with an 8-hour TTL. Logout deletes the session server-side.
- Authorization is checked in the protected layout **and** inside every admin page and **every** Server Action / admin API route (`requireAdmin`). There is no reliance on middleware.
- Passwords hashed with bcrypt (cost 12). Login rate-limited per IP and per account (MongoDB-backed, works across serverless instances).
- Public forms: Zod validation on client and server, honeypot, minimum fill time, same-origin check, rate limit (5/hour/IP), minimal data, no medical fields.
- Server Actions include Next.js built-in origin checks (CSRF). The upload API checks `Origin`.
- Security headers in `next.config.ts`; `/admin` and `/api` send `noindex` and are disallowed in `robots.txt`.

### Image uploads
- `ImageUpload` (`src/components/admin/ImageUpload.tsx`): drag and drop, preview, replace, remove. Images up to **8 MB** can be selected; the browser re-encodes them to WebP (max 2400 px) so the stored file is **at most 4 MB**, safely under Vercel's 4.5 MB function payload limit. If an image cannot be compressed below 4 MB, a clear error is shown. GIFs are kept as-is and must already be under 4 MB.
- `POST /api/upload` (admin only): validates folder whitelist (`products`, `gallery`, `pages`, `misc`), real file signature (JPEG/PNG/WebP/GIF; SVG and anything else rejected), size; stores a Buffer in `StoredUpload` with a UUID filename. Nothing is written to disk.
- `GET /api/uploads/[folder]/[filename]`: strict validation (no traversal), correct `Content-Type`/`Content-Length`, `nosniff`, and `immutable` one-year caching (every replacement gets a new URL).
- Replacing: the new file is uploaded first, references are updated, and the old upload is deleted only once nothing references it. The Media page blocks deleting images that are in use.

## 5. Testing

```bash
npm run typecheck && npm run lint && npm test
# E2E: needs a running server + a TEST database with an admin user in .env.local
npx tsx scripts/test-db.mts      # optional: throwaway in-memory MongoDB on port 27999 (dev only)
npm run seed && npm run create-admin
npm run dev -- -p 3100
npm run test:e2e
```

The E2E global setup only clears rate-limit counters when `MONGODB_URI` points at `localhost`/`127.0.0.1`; it never touches a remote database. **Do not run E2E tests against production**: they create and delete content.

## 6. Content rules (please keep)

- Do not add addresses, licenses, certifications, years of experience, reviews, statistics, hours or service areas until the owner provides and confirms them.
- The 8 services in `src/config/content.ts` were confirmed by the owner in December 2026. Add or change services through Admin > Services. Medication Reminders must remain "reminders only" (no medication administration unless separately authorized).
- Do not claim HIPAA compliance or any regulatory certification without a formal review.
- Stock photos must not be presented as actual staff or clients.

## 7. Project structure

```
src/
  app/(website)/          public pages + layout (header, footer)
  app/admin/login         sign-in
  app/admin/(protected)/  dashboard pages (overview, pages, services, appointments, messages, media, faqs, settings)
  app/api/                appointments, contact, upload, uploads/[folder]/[filename]
  actions/                Server Actions (auth, admin mutations)
  components/             layout, home, about, services, appointment, contact, admin, animations, ui, shared
  config/                 site.ts (verified business info), content.ts (editable fields + defaults)
  lib/                    mongodb, auth, data (cached reads), cache tags, validations, upload, references, email, rate-limit, seo
  models/                 AdminUser, AdminSession, PageContent, Service, Appointment, ContactMessage, FAQ, SiteSettings, StoredUpload, RateLimit
scripts/                  seed, create-admin, placeholder images, test-db
tests/unit, tests/e2e
```
