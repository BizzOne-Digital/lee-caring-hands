"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { PLACEHOLDER_IMAGE, resolveImageSrc } from "@/lib/images";

export function SafeImage({ src, alt, ...props }: Omit<ImageProps, "src"> & { src: string }) {
  const [failed, setFailed] = useState(false);
  const resolved = failed ? PLACEHOLDER_IMAGE : resolveImageSrc(src);
  return (
    <Image
      {...props}
      src={resolved}
      alt={alt}
      // Uploads are already compressed WebP/JPEG served with immutable caching.
      unoptimized={resolved.startsWith("/api/uploads/")}
      onError={() => setFailed(true)}
    />
  );
}
