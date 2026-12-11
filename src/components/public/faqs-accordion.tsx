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
    <div className="divide-y divide-[var(--club-border-subtle)] overflow-hidden rounded-2xl border border-[var(--club-border)] bg-[var(--club-surface)] shadow-xs">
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
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-[var(--club-fg)] transition-colors hover:bg-[var(--club-surface-alt)] sm:px-6"
            >
              <span className="text-sm sm:text-base">{faq.question}</span>
              <span
                className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors",
                  !isOpen && "bg-[var(--club-surface-alt)] text-[var(--club-fg-subtle)]"
                )}
                style={
                  isOpen
                    ? {
                        backgroundColor: "var(--club-soft-active)",
                        color: "var(--club-accent)",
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
                className="border-t border-[var(--club-border-subtle)] bg-[var(--club-surface-alt)]/60 px-5 py-4 text-sm leading-relaxed whitespace-pre-line text-[var(--club-fg-muted)] sm:px-6"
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
