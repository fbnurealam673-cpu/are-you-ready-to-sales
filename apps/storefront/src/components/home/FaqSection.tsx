"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

/** Accordion of FAQs managed from the dashboard's FAQ page. */
export function FaqSection({ title, faqs }: { title: string; faqs: FaqItem[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  if (faqs.length === 0) return null;

  return (
    <section id="faqs" className="scroll-mt-20 bg-white py-12 sm:py-16">
      <div className="max-w-3xl mx-auto px-4">
        {title && <h2 className="text-2xl lg:text-3xl font-bold text-center text-gray-900 mb-8">{title}</h2>}
        <div className="space-y-3">
          {faqs.map((faq) => {
            const isOpen = openId === faq.id;
            const panelId = `faq-panel-${faq.id}`;
            return (
              <div key={faq.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <h3>
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : faq.id)}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left"
                  >
                    <span className="font-semibold text-gray-800 min-w-0">{faq.question}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-gray-400 transition-transform ${isOpen ? "rotate-180" : ""}`}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                {isOpen && (
                  <p id={panelId} className="px-5 pb-4 text-gray-600 leading-relaxed whitespace-pre-line">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
