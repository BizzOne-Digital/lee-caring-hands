"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { CalendarDays, Loader2, Info, CheckCircle2 } from "lucide-react";
import { appointmentSchema, type AppointmentInput } from "@/lib/validations";
import { preferredTimes, relationships } from "@/config/site";
import { FormField, Honeypot, inputClasses } from "@/components/ui/FormField";
import { buttonClasses } from "@/components/ui/Button";
import { toISODate } from "@/lib/utils";

type ServiceOption = { _id: string; title: string; slug: string };
export const CONFIRMATION =
  "Thank you for your appointment request. Our team will contact you to discuss availability and the next steps.";

const noopSubscribe = () => () => {};
const EMPTY = {
  fullName: "",
  email: "",
  phone: "",
  serviceId: "",
  preferredDate: "",
  preferredTime: "",
  relationship: "",
  website: "",
  consent: false,
} as unknown as AppointmentInput;

export function AppointmentForm({ services }: { services: ServiceOption[] }) {
  const params = useSearchParams();
  const preselect = useMemo(() => services.find((s) => s.slug === params.get("service"))?._id ?? "", [params, services]);
  const startedAt = useRef<number>(0);
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<AppointmentInput>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: EMPTY,
  });

  // Client-only "today" for the date picker minimum (server render has no reliable local date).
  const today = useSyncExternalStore(noopSubscribe, () => toISODate(new Date()), () => "");
  useEffect(() => {
    if (preselect) setValue("serviceId", preselect);
  }, [preselect, setValue]);

  const onSubmit = async (values: AppointmentInput) => {
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, startedAt: startedAt.current }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error || "We could not send your request. Please try again or call us.");
      toast.success(CONFIRMATION);
      setSubmitted(true);
      reset(EMPTY);
      startedAt.current = 0;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  };

  const err = (k: keyof AppointmentInput) => errors[k]?.message as string | undefined;
  const aria = (k: keyof AppointmentInput) => ({
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `${k}-error` : undefined,
  });

  return (
    <form
      onFocusCapture={() => {
        if (!startedAt.current) startedAt.current = Date.now();
      }}
      onSubmit={(e) => handleSubmit(onSubmit)(e)}
      noValidate className="relative space-y-5" aria-describedby="appt-notice">
      {submitted ? (
        <div role="status" className="flex gap-3 rounded-2xl border border-green-200 bg-green-50 p-4 text-[15.5px] text-green-900">
          <CheckCircle2 aria-hidden className="mt-0.5 size-5 shrink-0" />
          <p>{CONFIRMATION}</p>
        </div>
      ) : null}
      <p id="appt-notice" className="flex gap-3 rounded-2xl bg-blush p-4 text-[15px] text-ink">
        <Info aria-hidden className="mt-0.5 size-5 shrink-0 text-brand" />
        <span>
          This is an <strong>appointment request</strong>, not a confirmed booking. Please do not include medical details, diagnoses, or insurance information.
        </span>
      </p>

      <Honeypot register={register("website")} />

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="fullName" label="Full Name" error={err("fullName")} className="sm:col-span-2">
          <input id="fullName" autoComplete="name" className={inputClasses} {...aria("fullName")} {...register("fullName")} />
        </FormField>
        <FormField id="email" label="Email Address" error={err("email")}>
          <input id="email" type="email" autoComplete="email" inputMode="email" className={inputClasses} {...aria("email")} {...register("email")} />
        </FormField>
        <FormField id="phone" label="Phone Number" error={err("phone")}>
          <input id="phone" type="tel" autoComplete="tel" inputMode="tel" className={inputClasses} {...aria("phone")} {...register("phone")} />
        </FormField>
        <FormField id="serviceId" label="Preferred Service" error={err("serviceId")} optional className="sm:col-span-2">
          <select id="serviceId" className={inputClasses} {...aria("serviceId")} {...register("serviceId")}>
            <option value="">Not sure yet / General consultation</option>
            {services.map((s) => (
              <option key={s._id} value={s._id}>
                {s.title}
              </option>
            ))}
          </select>
        </FormField>
        <FormField id="preferredDate" label="Preferred Date" error={err("preferredDate")}>
          <input id="preferredDate" type="date" min={today || undefined} className={inputClasses} {...aria("preferredDate")} {...register("preferredDate")} />
        </FormField>
        <FormField id="preferredTime" label="Preferred Time" error={err("preferredTime")}>
          <select id="preferredTime" className={inputClasses} {...aria("preferredTime")} {...register("preferredTime")}>
            <option value="" disabled>
              Select a time of day
            </option>
            {preferredTimes.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </FormField>
        <FormField id="relationship" label="Relationship to Care Recipient" error={err("relationship")} optional className="sm:col-span-2">
          <select id="relationship" className={inputClasses} {...aria("relationship")} {...register("relationship")}>
            <option value="">Prefer not to say</option>
            {relationships.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </FormField>
      </div>

      <div>
        <label className="flex cursor-pointer items-start gap-3 text-[15.5px]">
          <input type="checkbox" className="mt-1 size-5 shrink-0 accent-brand" {...aria("consent")} {...register("consent")} />
          <span>I agree to be contacted by phone or email about this request. I understand my information is used only to respond to my inquiry.</span>
        </label>
        {err("consent") ? (
          <p id="consent-error" role="alert" className="mt-1.5 text-[14px] font-medium text-brand">
            {err("consent")}
          </p>
        ) : null}
      </div>

      <button type="submit" disabled={isSubmitting} className={buttonClasses("primary", "lg", "w-full")}>
        {isSubmitting ? <Loader2 aria-hidden className="size-5 animate-spin" /> : <CalendarDays aria-hidden className="size-5" />}
        {isSubmitting ? "Sending request..." : "Request Appointment"}
      </button>
    </form>
  );
}
