"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import type { ActionResult } from "@/actions/admin";
import { cn } from "@/lib/utils";

export function useAdminAction() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<ActionResult>, opts?: { confirm?: string; onSuccess?: () => void }) => {
    if (opts?.confirm && !window.confirm(opts.confirm)) return;
    start(async () => {
      const res = await fn();
      if (res.ok) {
        if (res.message) toast.success(res.message);
        opts?.onSuccess?.();
        router.refresh();
      } else toast.error(res.error);
    });
  };
  return { pending, run };
}

export function ActionButton({
  action,
  confirm,
  children,
  className,
  variant = "default",
  label,
}: {
  action: () => Promise<ActionResult>;
  confirm?: string;
  children: React.ReactNode;
  className?: string;
  variant?: "default" | "danger" | "primary";
  label?: string;
}) {
  const { pending, run } = useAdminAction();
  return (
    <button
      type="button"
      aria-label={label}
      disabled={pending}
      onClick={() => run(action, { confirm })}
      className={cn(
        "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-semibold transition disabled:opacity-60",
        variant === "danger" && "border border-brand/30 text-brand hover:bg-blush",
        variant === "default" && "border border-line bg-white text-ink hover:border-brand hover:text-brand",
        variant === "primary" && "bg-brand-gradient text-white",
        className
      )}
    >
      {pending ? <Loader2 aria-hidden className="size-4 animate-spin" /> : null}
      {children}
    </button>
  );
}
