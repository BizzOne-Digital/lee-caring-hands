import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export const DEFAULT_LOGO = "/images/misc/logo.png";

export function Logo({ className, logoUrl }: { className?: string; logoUrl?: string }) {
  const src = logoUrl || DEFAULT_LOGO;
  return (
    <Link href="/" className={cn("inline-flex shrink-0 items-center rounded-lg", className)} aria-label="LEE Caring Hands For The Elderly, home">
      <Image
        src={src}
        alt="LEE Caring Hands For The Elderly"
        width={600}
        height={300}
        priority
        unoptimized={src.startsWith("/api/uploads/")}
        sizes="(min-width: 768px) 160px, 136px"
        className="h-[68px] w-auto md:h-20"
      />
    </Link>
  );
}
