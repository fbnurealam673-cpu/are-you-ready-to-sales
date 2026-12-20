import React from "react";
import type { HomepageContent } from "@repo/api-client";

/** Dark numbers strip shown right above the footer. */
export function StatsStrip({ stats }: { stats: HomepageContent["stats"] }) {
  if (!stats.enabled || stats.items.length === 0) return null;
  const count = stats.items.length;
  const lgCols =
    count >= 6 ? "lg:grid-cols-6" : count === 5 ? "lg:grid-cols-5" : count === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3";

  return (
    <section className="bg-[#111111] text-white" aria-label="আমাদের সংখ্যা">
      <div className={`max-w-7xl mx-auto px-4 py-8 sm:py-10 grid grid-cols-2 sm:grid-cols-3 ${lgCols} gap-x-4 gap-y-6`}>
        {stats.items.map((s, i) => (
          <div key={i} className="text-center min-w-0">
            <p className="text-2xl sm:text-3xl font-bold text-brand-secondary leading-tight">{s.value}</p>
            {s.label && <p className="mt-1 text-sm text-slate-300 leading-snug">{s.label}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}
