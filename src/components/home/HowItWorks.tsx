import { PhoneCall, CalendarCheck, ClipboardList } from "lucide-react";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Stagger, StaggerItem } from "@/components/animations/Reveal";

const steps = [
  { n: "01", icon: PhoneCall, title: "Get in Touch", text: "Contact us to discuss your loved one's care needs." },
  { n: "02", icon: CalendarCheck, title: "Request an Appointment", text: "Choose your preferred date and time for an introductory consultation." },
  { n: "03", icon: ClipboardList, title: "Explore Care Options", text: "Discuss suitable support options directly with our team." },
];

export function HowItWorks({ title }: { title: string }) {
  return (
    <section aria-labelledby="steps-heading" className="bg-warm py-20 md:py-28">
      <div className="container-site">
        <SectionHeading id="steps-heading" label="How It Works" title={title} center />
        <Stagger as="ul" className="relative mt-14 grid gap-12 md:grid-cols-3 md:gap-8">
          <li aria-hidden className="absolute left-[16%] right-[16%] top-12 hidden border-t-2 border-dashed border-brand/30 md:block" />
          {steps.map(({ n, icon: Icon, title: t, text }) => (
            <StaggerItem key={n} as="li" className="relative flex flex-col items-center text-center">
              <span className="relative inline-flex size-24 items-center justify-center rounded-full bg-white text-brand shadow-soft ring-8 ring-warm">
                <Icon aria-hidden className="size-10" strokeWidth={1.6} />
                <span className="absolute -right-1 -top-1 inline-flex size-9 items-center justify-center rounded-full bg-brand-gradient text-sm font-bold text-white">
                  {n}
                </span>
              </span>
              <h3 className="mt-6 font-sans text-xl font-bold">{t}</h3>
              <p className="mt-2 max-w-xs text-[16px]">{text}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
