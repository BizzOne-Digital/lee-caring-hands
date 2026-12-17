import { cn } from "@/lib/utils";
import { Reveal } from "@/components/animations/Reveal";

export function SectionLabel({ children, center }: { children: React.ReactNode; center?: boolean }) {
  return (
    <p className={cn("flex items-center gap-3 text-[15px] font-bold uppercase tracking-[0.14em] text-brand", center && "justify-center")}>
      <span aria-hidden className="h-px w-8 bg-brand" />
      {children}
      {center ? <span aria-hidden className="h-px w-8 bg-brand" /> : null}
    </p>
  );
}

export function SectionHeading({
  label,
  title,
  highlight,
  text,
  center,
  className,
  as: As = "h2",
  id,
}: {
  label?: string;
  title: string;
  highlight?: string;
  text?: string;
  center?: boolean;
  className?: string;
  as?: "h1" | "h2";
  /** Heading id, for sections that use aria-labelledby. */
  id?: string;
}) {
  return (
    <Reveal className={cn("max-w-2xl", center && "mx-auto text-center", className)}>
      {label ? <SectionLabel center={center}>{label}</SectionLabel> : null}
      <As id={id} className="text-section mt-3 font-bold">
        {title}
        {highlight ? (
          <>
            {" "}
            <em className="text-brand">{highlight}</em>
          </>
        ) : null}
      </As>
      {text ? <p className="mt-4 text-[17px] text-body md:text-lg">{text}</p> : null}
    </Reveal>
  );
}
