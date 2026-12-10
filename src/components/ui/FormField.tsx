import { cn } from "@/lib/utils";

export const inputClasses =
  "block w-full min-h-12 rounded-xl border border-line bg-white px-4 py-3 text-[16px] text-ink placeholder:text-muted transition focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15 aria-[invalid=true]:border-brand aria-[invalid=true]:bg-blush/40 disabled:opacity-60";

export function FormField({
  id,
  label,
  error,
  hint,
  optional,
  children,
  className,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-[15px] font-semibold text-ink">
        {label}
        {optional ? <span className="ml-1 font-normal text-muted">(optional)</span> : <span aria-hidden className="ml-0.5 text-brand">*</span>}
      </label>
      {children}
      {hint && !error ? (
        <p id={`${id}-hint`} className="text-[14px] text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-[14px] font-medium text-brand">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** Visually hidden honeypot; real users never fill it. */
export function Honeypot({ register }: { register: React.InputHTMLAttributes<HTMLInputElement> }) {
  return (
    <div aria-hidden className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden">
      <label>
        Website
        <input type="text" tabIndex={-1} autoComplete="off" {...register} />
      </label>
    </div>
  );
}
