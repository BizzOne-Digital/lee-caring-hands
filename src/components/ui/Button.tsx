import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "outline" | "white" | "ghost" | "danger";
type Size = "md" | "lg" | "sm";

const variants: Record<Variant, string> = {
  primary: "bg-brand-gradient text-white shadow-brand hover:brightness-110",
  outline: "border-2 border-ink bg-white text-ink hover:bg-ink hover:text-white",
  white: "bg-white text-brand shadow-soft hover:bg-blush",
  ghost: "text-ink hover:bg-blush hover:text-brand",
  danger: "bg-white text-brand border border-brand/40 hover:bg-blush",
};
const sizes: Record<Size, string> = {
  sm: "min-h-10 px-4 text-[15px] gap-2",
  md: "min-h-12 px-6 text-[15px] gap-2.5",
  lg: "min-h-14 px-7 text-base gap-3",
};

export function buttonClasses(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(
    "group inline-flex items-center justify-center rounded-xl font-semibold transition duration-300 hover:-translate-y-0.5 active:translate-y-0 disabled:pointer-events-none disabled:opacity-60",
    variants[variant],
    sizes[size],
    className
  );
}

export function ArrowIcon({ className }: { className?: string }) {
  return <ArrowRight aria-hidden className={cn("size-4 transition-transform duration-300 group-hover:translate-x-1", className)} />;
}

export function ButtonLink({
  href,
  variant,
  size,
  className,
  children,
  arrow,
  external,
  ...rest
}: {
  href: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  children: React.ReactNode;
  arrow?: boolean;
  external?: boolean;
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  const cls = buttonClasses(variant, size, className);
  const inner = (
    <>
      {children}
      {arrow ? <ArrowIcon /> : null}
    </>
  );
  if (external || href.startsWith("tel:") || href.startsWith("mailto:") || href.startsWith("http")) {
    return (
      <a href={href} className={cls} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...rest}>
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} {...rest}>
      {inner}
    </Link>
  );
}
