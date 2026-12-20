"use client";

import React, { useState } from "react";
import type { HomepageContent, HpCategoryItem } from "@repo/api-client";
import { FALLBACK_IMAGE } from "./hooks";

/** 6 cards per row, 2 rows (12 cards) on desktop; "see more" below. */
const VISIBLE_COUNT = 12;

interface CategoryGridProps {
  categories: HomepageContent["categories"];
  onSelect: (item: HpCategoryItem) => void;
  onSeeMore: () => void;
}

export function CategoryGrid({ categories, onSelect, onSeeMore }: CategoryGridProps) {
  const [expanded, setExpanded] = useState(false);
  const items = categories.items;
  if (items.length === 0) return null;

  const hasMore = items.length > VISIBLE_COUNT;
  const visible = expanded ? items : items.slice(0, VISIBLE_COUNT);

  return (
    <section id="categories" className="scroll-mt-20 bg-white py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4">
        {(categories.title || categories.subtitle) && (
          <div className="text-center mb-8">
            {categories.title && (
              <h2 className="text-2xl lg:text-3xl font-bold text-gray-900">{categories.title}</h2>
            )}
            {categories.subtitle && <p className="text-gray-500 mt-2">{categories.subtitle}</p>}
          </div>
        )}

        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
          {visible.map((item, idx) => (
            <button
              key={`${item.name}-${idx}`}
              type="button"
              onClick={() => onSelect(item)}
              className="group bg-white rounded-2xl p-2 sm:p-3 border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col text-left min-w-0"
            >
              <div className="aspect-square rounded-xl bg-gray-100 overflow-hidden mb-2 w-full">
                <img
                  alt={item.name}
                  loading="lazy"
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                  src={item.image || FALLBACK_IMAGE}
                  onError={(e) => {
                    const img = e.target as HTMLImageElement;
                    if (img.src !== FALLBACK_IMAGE) img.src = FALLBACK_IMAGE;
                  }}
                />
              </div>
              <p className="text-xs sm:text-sm font-semibold text-gray-800 line-clamp-2 leading-snug">
                {item.name}
              </p>
            </button>
          ))}
        </div>

        {categories.seeMoreLabel && (
          <div className="flex justify-center mt-8">
            <button
              type="button"
              onClick={() => (hasMore ? setExpanded((v) => !v) : onSeeMore())}
              className="px-8 py-2.5 rounded-full on-brand bg-brand-hover text-sm font-bold"
            >
              {hasMore && expanded ? "কম দেখুন" : categories.seeMoreLabel}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
