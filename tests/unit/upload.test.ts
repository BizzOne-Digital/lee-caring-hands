import { describe, expect, it } from "vitest";
import { detectImageMime, isValidFilename, isValidFolder, parseUploadUrl } from "@/lib/upload";
import { resolveImageSrc, PLACEHOLDER_IMAGE } from "@/lib/images";

const bytes = (...b: number[]) => new Uint8Array([...b, ...new Array(16).fill(0)]);

describe("detectImageMime", () => {
  it("detects real image signatures", () => {
    expect(detectImageMime(bytes(0xff, 0xd8, 0xff, 0xe0))).toBe("image/jpeg");
    expect(detectImageMime(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a))).toBe("image/png");
    expect(detectImageMime(bytes(0x47, 0x49, 0x46, 0x38, 0x39, 0x61))).toBe("image/gif");
    expect(detectImageMime(bytes(0x52, 0x49, 0x46, 0x46, 1, 2, 3, 4, 0x57, 0x45, 0x42, 0x50))).toBe("image/webp");
  });
  it("rejects SVG, HTML, executables and short files", () => {
    expect(detectImageMime(new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'))).toBeNull();
    expect(detectImageMime(new TextEncoder().encode("<!DOCTYPE html><html></html>"))).toBeNull();
    expect(detectImageMime(bytes(0x4d, 0x5a, 0x90, 0x00))).toBeNull(); // Windows PE
    expect(detectImageMime(bytes(0x7f, 0x45, 0x4c, 0x46))).toBeNull(); // ELF
    expect(detectImageMime(new Uint8Array([0xff, 0xd8]))).toBeNull();
  });
});

describe("folder and filename validation", () => {
  it("accepts whitelisted folders only", () => {
    expect(isValidFolder("pages")).toBe(true);
    expect(isValidFolder("products")).toBe(true);
    expect(isValidFolder("../pages")).toBe(false);
    expect(isValidFolder("private")).toBe(false);
  });
  it("accepts only generated uuid filenames and rejects traversal", () => {
    expect(isValidFilename("0b3c3f0e-8c1a-4d55-9a8e-2b9d6f2f5a11.webp")).toBe(true);
    for (const bad of ["../../etc/passwd", "..%2F..%2Fsecret", "a/b.webp", "a\\b.webp", "image.svg", "0b3c3f0e-8c1a-4d55-9a8e-2b9d6f2f5a11.svg", "x.webp", ""]) {
      expect(isValidFilename(bad)).toBe(false);
    }
  });
  it("parses only valid upload URLs", () => {
    expect(parseUploadUrl("/api/uploads/pages/0b3c3f0e-8c1a-4d55-9a8e-2b9d6f2f5a11.webp")).toEqual({
      folder: "pages",
      filename: "0b3c3f0e-8c1a-4d55-9a8e-2b9d6f2f5a11.webp",
    });
    expect(parseUploadUrl("/api/uploads/pages/../x.webp")).toBeNull();
    expect(parseUploadUrl("https://evil.example/x.webp")).toBeNull();
  });
});

describe("resolveImageSrc", () => {
  it("falls back for missing, legacy or unsafe paths", () => {
    expect(resolveImageSrc("")).toBe(PLACEHOLDER_IMAGE);
    expect(resolveImageSrc(undefined)).toBe(PLACEHOLDER_IMAGE);
    expect(resolveImageSrc("/uploads/old-file.jpg")).toBe(PLACEHOLDER_IMAGE);
    expect(resolveImageSrc("/images/../../secret")).toBe(PLACEHOLDER_IMAGE);
    expect(resolveImageSrc("javascript:alert(1)")).toBe(PLACEHOLDER_IMAGE);
    expect(resolveImageSrc("/images/hero/hero-desktop.webp")).toBe("/images/hero/hero-desktop.webp");
  });
});
