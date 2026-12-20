"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import type { HomepageContent } from "@repo/api-client";
import { usePrefersReducedMotion } from "./hooks";

/** Thin rotating announcement bar below the header (texts come from the dashboard). */
export function TextSlider({ slider }: { slider: HomepageContent["slider"] }) {
  const items = slider.items;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (items.length < 2 || paused || reducedMotion) return;
    const id = window.setInterval(
      () => setIndex((i) => (i + 1) % items.length),
      Math.max(2, slider.intervalSeconds) * 1000,
    );
    return () => window.clearInterval(id);
  }, [items.length, paused, reducedMotion, slider.intervalSeconds]);

  useEffect(() => {
    if (index >= items.length) setIndex(0);
  }, [index, items.length]);

  if (!slider.enabled || items.length === 0) return null;

  const go = (delta: number) => setIndex((i) => (i + delta + items.length) % items.length);

  return (
    <div
      className="bg-brand-secondary"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="max-w-7xl mx-auto px-2 sm:px-4 min-h-[44px] flex items-center gap-1 sm:gap-2">
        {items.length > 1 && (
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="আগের লেখা"
            className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/10 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
        <div className="flex-1 min-w-0 overflow-hidden" aria-live="polite">
          <p
            key={index}
            className="flex items-center justify-center gap-2 text-center text-sm sm:text-base font-bold leading-snug py-2 animate-in fade-in slide-in-from-bottom-2 duration-500 motion-reduce:animate-none"
          >
            <Sparkles className="w-4 h-4 shrink-0 hidden sm:block" aria-hidden="true" />
            <span>{items[index] ?? items[0]}</span>
          </p>
        </div>
        {items.length > 1 && (
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="পরের লেখা"
            className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/10 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
