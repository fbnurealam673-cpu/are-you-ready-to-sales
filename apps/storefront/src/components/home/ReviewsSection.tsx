"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Star } from "lucide-react";
import { toBanglaDigits, type HomepageContent } from "@repo/api-client";

/** Customer reviews carousel: photo + comment, 2 cards per view on desktop, 1 on mobile. */
export function ReviewsSection({ reviews }: { reviews: HomepageContent["reviews"] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const [pageCount, setPageCount] = useState(1);

  const measure = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const pages = Math.max(1, Math.round(el.scrollWidth / el.clientWidth));
    setPageCount(pages);
    setPage(Math.min(pages - 1, Math.round(el.scrollLeft / el.clientWidth)));
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure, reviews.items.length]);

  if (!reviews.enabled || reviews.items.length === 0) return null;

  const goTo = (p: number) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollTo({ left: p * el.clientWidth, behavior: "smooth" });
  };

  return (
    <section id="reviews" className="scroll-mt-20 bg-gray-50 py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-8">
          {reviews.title && <h2 className="text-2xl lg:text-3xl font-bold text-gray-900">{reviews.title}</h2>}
          {reviews.subtitle && <p className="text-gray-500 mt-2">{reviews.subtitle}</p>}
        </div>

        <div
          ref={trackRef}
          onScroll={measure}
          className="flex gap-4 sm:gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {reviews.items.map((r, i) => (
            <article
              key={i}
              className="snap-start shrink-0 w-full md:w-[calc(50%-12px)] bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6 flex flex-col"
            >
              <div className="flex gap-1 text-orange-500" aria-label={`${toBanglaDigits(r.rating)} তারকা রেটিং`}>
                {Array.from({ length: 5 }).map((_, s) => (
                  <Star key={s} className={`w-5 h-5 ${s < r.rating ? "fill-current" : "text-gray-300"}`} />
                ))}
              </div>
              <p className="mt-4 text-gray-700 leading-relaxed flex-1 whitespace-pre-line">{r.comment}</p>
              <div className="mt-5 flex items-center gap-3">
                {r.image ? (
                  <img
                    src={r.image}
                    alt={r.name}
                    loading="lazy"
                    className="w-12 h-12 rounded-full object-cover border border-gray-200"
                  />
                ) : (
                  <span className="w-12 h-12 rounded-full bg-brand/10 text-brand font-bold flex items-center justify-center">
                    {r.name.trim().charAt(0)}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="font-bold text-gray-900 truncate">{r.name}</p>
                  {r.role && <p className="text-sm text-gray-500 truncate">{r.role}</p>}
                </div>
              </div>
            </article>
          ))}
        </div>

        {pageCount > 1 && (
          <div className="flex justify-center gap-2 mt-6">
            {Array.from({ length: pageCount }).map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`${toBanglaDigits(i + 1)} নম্বর পাতা`}
                aria-current={i === page}
                className={`h-2.5 rounded-full transition-all ${i === page ? "w-6 bg-brand" : "w-2.5 bg-gray-300"}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
