"use client";

import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Send, Loader2, ShieldAlert } from "lucide-react";
import { contactSchema, type ContactInput } from "@/lib/validations";
import { FormField, Honeypot, inputClasses } from "@/components/ui/FormField";
import { buttonClasses } from "@/components/ui/Button";

export function ContactForm() {
  const params = useSearchParams();
  const startedAt = useRef(0);
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput>({ resolver: zodResolver(contactSchema), defaultValues: { phone: "", website: "" } });

  useEffect(() => {
    const subject = params.get("subject");
    if (subject) setValue("subject", subject.slice(0, 150));
  }, [params, setValue]);

  const onSubmit = async (values: ContactInput) => {
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, startedAt: startedAt.current }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error || "We could not send your message. Please try again or call us.");
      toast.success("Thank you for your message. Our team will get back to you soon.");
      reset({ phone: "", website: "", fullName: "", email: "", subject: "", message: "" });
      startedAt.current = 0;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  };

  const err = (k: keyof ContactInput) => errors[k]?.message as string | undefined;
  const aria = (k: keyof ContactInput) => ({
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `c-${k}-error` : undefined,
  });

  return (
    <form
      onFocusCapture={() => {
        if (!startedAt.current) startedAt.current = Date.now();
      }}
      onSubmit={(e) => handleSubmit(onSubmit)(e)}
      noValidate className="relative space-y-5">
      <p className="flex gap-3 rounded-2xl bg-blush p-4 text-[15px] text-ink">
        <ShieldAlert aria-hidden className="mt-0.5 size-5 shrink-0 text-brand" />
        <span>Please do not submit private medical information, diagnoses, medication details, or insurance numbers through this form.</span>
      </p>
      <Honeypot register={register("website")} />
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="c-fullName" label="Full Name" error={err("fullName")}>
          <input id="c-fullName" autoComplete="name" className={inputClasses} {...aria("fullName")} {...register("fullName")} />
        </FormField>
        <FormField id="c-email" label="Email" error={err("email")}>
          <input id="c-email" type="email" autoComplete="email" className={inputClasses} {...aria("email")} {...register("email")} />
        </FormField>
        <FormField id="c-phone" label="Phone" error={err("phone")} optional>
          <input id="c-phone" type="tel" autoComplete="tel" className={inputClasses} {...aria("phone")} {...register("phone")} />
        </FormField>
        <FormField id="c-subject" label="Subject" error={err("subject")}>
          <input id="c-subject" className={inputClasses} {...aria("subject")} {...register("subject")} />
        </FormField>
        <FormField id="c-message" label="General Message" error={err("message")} className="sm:col-span-2">
          <textarea id="c-message" rows={5} className={`${inputClasses} resize-y`} {...aria("message")} {...register("message")} />
        </FormField>
      </div>
      <div>
        <label className="flex cursor-pointer items-start gap-3 text-[15.5px]">
          <input type="checkbox" className="mt-1 size-5 shrink-0 accent-brand" {...aria("consent")} {...register("consent")} />
          <span>I agree to be contacted about my message. My information is used only to respond to this inquiry.</span>
        </label>
        {err("consent") ? (
          <p id="c-consent-error" role="alert" className="mt-1.5 text-[14px] font-medium text-brand">
            {err("consent")}
          </p>
        ) : null}
      </div>
      <button type="submit" disabled={isSubmitting} className={buttonClasses("primary", "lg", "w-full sm:w-auto")}>
        {isSubmitting ? <Loader2 aria-hidden className="size-5 animate-spin" /> : <Send aria-hidden className="size-5" />}
        {isSubmitting ? "Sending..." : "Send Message"}
      </button>
    </form>
  );
}
