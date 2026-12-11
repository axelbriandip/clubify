"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { MembershipFaq } from "@/lib/clubs";
import { cn } from "@/lib/utils";

type FaqsAccordionProps = {
  faqs: MembershipFaq[];
};

export function FaqsAccordion({ faqs }: FaqsAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  if (faqs.length === 0) return null;

  return (
    <div className="divide-y divide-slate-200/80 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
      {faqs.map((faq, idx) => {
        const isOpen = openIndex === idx;
        const panelId = `faq-panel-${idx}`;
        const buttonId = `faq-button-${idx}`;

        return (
          <div key={idx}>
            <button
              id={buttonId}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-slate-900 transition-colors hover:bg-slate-50 sm:px-6"
            >
              <span className="text-sm sm:text-base">{faq.question}</span>
              <span
                className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors",
                  isOpen ? "text-slate-900" : "bg-slate-100 text-slate-500"
                )}
                style={
                  isOpen
                    ? {
                        backgroundColor: "var(--club-primary-soft)",
                        color: "var(--club-accent-ink)",
                      }
                    : undefined
                }
              >
                <ChevronDown
                  className={cn(
                    "h-4 w-4 transition-transform duration-200",
                    isOpen && "rotate-180"
                  )}
                />
              </span>
            </button>

            {isOpen && (
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                className="border-t border-slate-100 bg-slate-50/70 px-5 py-4 text-sm leading-relaxed whitespace-pre-line text-slate-600 sm:px-6"
              >
                {faq.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
