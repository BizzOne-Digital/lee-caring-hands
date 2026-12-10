import type { Metadata } from "next";
import { LoginForm } from "@/components/admin/LoginForm";
import { LogoMark } from "@/components/shared/LogoMark";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-warm p-4">
      <div className="w-full max-w-md rounded-[28px] bg-white p-8 shadow-soft ring-1 ring-line sm:p-10">
        <div className="flex flex-col items-center text-center">
          <LogoMark className="h-16 w-auto" />
          <h1 className="mt-4 text-3xl font-bold">Admin Sign In</h1>
          <p className="mt-2 text-[15px] text-muted">LEE Caring Hands For The Elderly</p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
