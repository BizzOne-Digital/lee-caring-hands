"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { CalendarDays, Phone } from "lucide-react";
import { ArrowIcon, buttonClasses } from "@/components/ui/Button";
import type { PageContentMap } from "@/config/content";

const ease = [0.22, 1, 0.36, 1] as const;

export function HeroContent({ content, phone, phoneHref }: { content: PageContentMap; phone: string; phoneHref: string }) {
  return (
    <div className="max-w-[700px]">
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease }}
        className="inline-flex rounded-full bg-blush px-4 py-1.5 text-[15px] font-semibold text-brand ring-1 ring-brand/15"
      >
        {content.heroEyebrow}
      </motion.p>
      <motion.h1
        id="hero-heading"
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, delay: 0.08, ease }}
        className="text-hero mt-5 font-bold leading-[1.08] md:max-w-[640px]"
      >
        {content.heroTitle}{" "}
        <span className="relative inline-block whitespace-nowrap">
          <em className="text-brand">{content.heroHighlight}</em>
          <svg aria-hidden viewBox="0 0 300 20" preserveAspectRatio="none" className="absolute -bottom-2 left-[8%] h-3 w-[88%] md:-bottom-3 md:h-4">
            <motion.path
              d="M4 14C80 4 200 2 296 10"
              fill="none"
              stroke="#D90416"
              strokeWidth="4"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.7, delay: 0.5, ease }}
            />
          </svg>
        </span>
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2, ease }}
        className="mt-7 max-w-[540px] text-[17px] text-body md:text-lg"
      >
        {content.heroDescription}
      </motion.p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.3, ease }}>
          <Link href="/book-appointment" className={buttonClasses("primary", "lg", "w-full sm:w-auto")}>
            <CalendarDays aria-hidden className="size-5" />
            {content.heroPrimaryCta}
            <ArrowIcon />
          </Link>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.4, ease }}>
          <a href={phoneHref} className={buttonClasses("outline", "lg", "w-full sm:w-auto")} aria-label={`Call us at ${phone}`}>
            <Phone aria-hidden className="size-5 text-brand group-hover:text-white" />
            {phone}
          </a>
        </motion.div>
      </div>
    </div>
  );
}
