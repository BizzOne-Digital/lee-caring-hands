"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { updateMessage } from "@/actions/admin";

/** Marks a message read the first time its <details> is opened. */
export function MarkReadOnOpen({ id, isRead }: { id: string; isRead: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const router = useRouter();
  useEffect(() => {
    const details = ref.current?.closest("details");
    if (!details || isRead) return;
    const onToggle = () => {
      if (details.open) updateMessage(id, { isRead: true }).then(() => router.refresh());
    };
    details.addEventListener("toggle", onToggle, { once: true });
    return () => details.removeEventListener("toggle", onToggle);
  }, [id, isRead, router]);
  return <span ref={ref} hidden />;
}
