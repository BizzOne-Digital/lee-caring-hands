/**
 * Generates text-free, on-brand placeholder artwork (WebP) at the recommended sizes.
 * These are stand-ins until licensed photography or client-approved photos are supplied.
 * Replace any file in public/images with a real photo of the same name, or upload through the admin.
 *
 * Run: npm run images:placeholders   (only creates missing files; add -- --force to regenerate all)
 */
import sharp from "sharp";
import { existsSync, mkdirSync } from "fs";
import { dirname, join } from "path";

const out = join(process.cwd(), "public", "images");

const targets: { file: string; w: number; h: number; seed: number; focus?: "right" | "center" }[] = [
  { file: "hero/hero-desktop.webp", w: 2400, h: 1200, seed: 1, focus: "right" },
  { file: "hero/hero-mobile.webp", w: 1080, h: 1600, seed: 2 },
  { file: "about/home-about.webp", w: 1400, h: 1000, seed: 3 },
  { file: "about/why-choose-us.webp", w: 1400, h: 1100, seed: 4 },
  { file: "about/story.webp", w: 1400, h: 1100, seed: 5 },
  { file: "about/approach.webp", w: 1400, h: 1100, seed: 6 },
  { file: "banners/about-banner.webp", w: 2400, h: 800, seed: 7, focus: "right" },
  { file: "banners/services-banner.webp", w: 2400, h: 800, seed: 8, focus: "right" },
  { file: "banners/contact-banner.webp", w: 2400, h: 800, seed: 9, focus: "right" },
  { file: "services/personal-care.webp", w: 1200, h: 900, seed: 10 },
  { file: "services/medication-reminders.webp", w: 1200, h: 900, seed: 11 },
  { file: "services/meal-preparation.webp", w: 1200, h: 900, seed: 12 },
  { file: "services/companionship.webp", w: 1200, h: 900, seed: 13 },
  { file: "services/light-housekeeping.webp", w: 1200, h: 900, seed: 14 },
  { file: "services/transportation.webp", w: 1200, h: 900, seed: 18 },
  { file: "services/respite-care.webp", w: 1200, h: 900, seed: 19 },
  { file: "services/safety-mobility.webp", w: 1200, h: 900, seed: 20 },
  { file: "appointment/appointment.webp", w: 1200, h: 1500, seed: 15 },
  { file: "contact/contact.webp", w: 1200, h: 900, seed: 16 },
  { file: "misc/placeholder.webp", w: 1200, h: 900, seed: 17 },
];

function rand(seed: number) {
  let s = seed * 9301 + 49297;
  return () => ((s = (s * 9301 + 49297) % 233280) / 233280);
}

function svg(w: number, h: number, seed: number, focus: "right" | "center" = "center") {
  const r = rand(seed);
  const cx = focus === "right" ? w * 0.7 : w * 0.5;
  const cy = h * 0.5;
  const size = Math.min(w, h) * 0.42;
  const palettes = [
    ["#FBE3E1", "#F6C9C4", "#E9A69C"],
    ["#FAEDE4", "#F3D3C1", "#E4B39A"],
    ["#FCE8E6", "#F5D0CB", "#D98C85"],
  ];
  const p = palettes[seed % palettes.length];
  const bokeh = Array.from({ length: 14 }, () => {
    const x = r() * w;
    const y = r() * h;
    const rad = (0.04 + r() * 0.12) * Math.min(w, h);
    return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${rad.toFixed(0)}" fill="#fff" opacity="${(0.18 + r() * 0.3).toFixed(2)}"/>`;
  }).join("");
  const s = size / 200;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFF8F5"/><stop offset="0.55" stop-color="${p[0]}"/><stop offset="1" stop-color="${p[1]}"/>
    </linearGradient>
    <radialGradient id="glow" cx="${(cx / w).toFixed(2)}" cy="0.45" r="0.6">
      <stop offset="0" stop-color="#fff" stop-opacity="0.9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
    <filter id="blur"><feGaussianBlur stdDeviation="${(Math.min(w, h) * 0.02).toFixed(0)}"/></filter>
  </defs>
  <rect width="100%" height="100%" fill="url(#bg)"/>
  <g filter="url(#blur)">${bokeh}</g>
  <rect width="100%" height="100%" fill="url(#glow)"/>
  <g transform="translate(${cx - 100 * s} ${cy - 95 * s}) scale(${s})" opacity="0.9">
    <path d="M100 180S10 125 10 62C10 32 33 12 60 12C78 12 92 22 100 37C108 22 122 12 140 12C167 12 190 32 190 62C190 125 100 180 100 180Z" fill="${p[2]}" opacity="0.55"/>
    <path d="M18 92H70L82 66L98 120L113 78L122 92H182" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>
  </g>
</svg>`;
}

const force = process.argv.includes("--force");

async function main() {
  for (const t of targets) {
    const path = join(out, t.file);
    if (!force && existsSync(path)) continue; // never overwrite real photos

    mkdirSync(dirname(path), { recursive: true });
    await sharp(Buffer.from(svg(t.w, t.h, t.seed, t.focus))).webp({ quality: 72 }).toFile(path);
    console.log("generated", t.file);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
