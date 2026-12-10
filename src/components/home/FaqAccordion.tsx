"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export function FaqAccordion({ items }: { items: { _id: string; question: string; answer: string }[] }) {
  const [open, setOpen] = useState<string | null>(items[0]?._id ?? null);
  const base = useId();
  return (
    <div className="divide-y divide-line rounded-3xl border border-line bg-white shadow-card">
      {items.map((item, i) => {
        const isOpen = open === item._id;
        const btnId = `${base}-q-${i}`;
        const panelId = `${base}-a-${i}`;
        return (
          <div key={item._id}>
            <h3 className="font-sans">
              <button
                id={btnId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : item._id)}
                className="flex min-h-16 w-full items-center justify-between gap-4 px-5 py-4 text-left text-[17px] font-bold text-ink hover:text-brand md:px-7 md:text-lg"
              >
                {item.question}
                <span
                  aria-hidden
                  className={cn(
                    "inline-flex size-9 shrink-0 items-center justify-center rounded-full transition duration-300",
                    isOpen ? "rotate-45 bg-brand text-white" : "bg-blush text-brand"
                  )}
                >
                  <Plus className="size-5" />
                </span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen ? (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={btnId}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <p className="px-5 pb-6 text-[16.5px] md:px-7">{item.answer}</p>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
