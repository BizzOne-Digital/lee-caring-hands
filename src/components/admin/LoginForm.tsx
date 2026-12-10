"use client";

import { useActionState } from "react";
import { Loader2, LogIn } from "lucide-react";
import { loginAction, type LoginState } from "@/actions/auth";
import { inputClasses } from "@/components/ui/FormField";
import { buttonClasses } from "@/components/ui/Button";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, {});
  return (
    <form action={action} className="mt-8 space-y-5">
      {state.error ? (
        <p role="alert" className="rounded-xl bg-blush p-3 text-[15px] font-medium text-brand">
          {state.error}
        </p>
      ) : null}
      <div className="space-y-1.5">
        <label htmlFor="email" className="text-[15px] font-semibold text-ink">
          Email
        </label>
        <input id="email" name="email" type="email" autoComplete="username" required className={inputClasses} />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="password" className="text-[15px] font-semibold text-ink">
          Password
        </label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className={inputClasses} />
      </div>
      <button type="submit" disabled={pending} className={buttonClasses("primary", "lg", "w-full")}>
        {pending ? <Loader2 aria-hidden className="size-5 animate-spin" /> : <LogIn aria-hidden className="size-5" />}
        {pending ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
