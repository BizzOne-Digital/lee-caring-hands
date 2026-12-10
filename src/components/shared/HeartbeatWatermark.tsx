import { cn } from "@/lib/utils";

export function HeartbeatWatermark({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 400 360" className={cn("pointer-events-none select-none", className)}>
      <path
        d="M200 330S30 230 30 115C30 60 72 25 120 25C155 25 182 45 200 75C218 45 245 25 280 25C328 25 370 60 370 115C370 230 200 330 200 330Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="14"
      />
      <path d="M40 170H140L165 120L200 230L230 140L250 170H360" fill="none" stroke="currentColor" strokeWidth="12" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}
