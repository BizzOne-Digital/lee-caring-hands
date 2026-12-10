"use client";

import { useSyncExternalStore } from "react";

// Rendered on the client so the static, cached footer always shows the current year.
const subscribe = () => () => {};
export function CopyrightYear() {
  const year = useSyncExternalStore(
    subscribe,
    () => new Date().getFullYear(),
    () => null
  );
  return <span suppressHydrationWarning>{year ?? ""}</span>;
}
