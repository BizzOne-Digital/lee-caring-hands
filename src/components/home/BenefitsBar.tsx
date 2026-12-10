import { HeartHandshake, ShieldCheck, Users, HeartPulse } from "lucide-react";
import { Reveal } from "@/components/animations/Reveal";

const items = [
  { icon: HeartHandshake, top: "Personalized", bottom: "Senior Care" },
  { icon: ShieldCheck, top: "Safe &", bottom: "Reliable Support" },
  { icon: Users, top: "Compassionate", bottom: "Care" },
  { icon: HeartPulse, top: "Supporting", bottom: "Quality of Life" },
];

export function BenefitsBar() {
  return (
    <div className="container-site relative z-10 -mt-10 md:-mt-16">
      <Reveal>
        <ul className="grid grid-cols-2 gap-y-6 rounded-3xl bg-white p-5 shadow-soft ring-1 ring-line/70 sm:p-7 lg:grid-cols-4 lg:p-8">
          {items.map(({ icon: Icon, top, bottom }, i) => (
            <li
              key={top}
              className={`flex flex-col items-center gap-3 px-2 text-center sm:flex-row sm:text-left lg:justify-center lg:px-4 ${i > 0 ? "lg:border-l lg:border-line" : ""} ${i % 2 === 1 ? "border-l border-line lg:border-l" : ""}`}
            >
              <span className="inline-flex size-14 shrink-0 items-center justify-center rounded-2xl bg-blush text-brand">
                <Icon aria-hidden className="size-8" strokeWidth={1.6} />
              </span>
              <p className="text-[16px] font-bold leading-snug text-ink md:text-[17px]">
                {top}
                <br />
                {bottom}
              </p>
            </li>
          ))}
        </ul>
      </Reveal>
    </div>
  );
}
