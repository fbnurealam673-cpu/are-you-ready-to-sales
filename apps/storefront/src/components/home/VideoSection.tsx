"use client";

import React, { useState } from "react";
import { Play, Package, Wallet, Image as ImageIcon, Truck, LucideIcon } from "lucide-react";
import { youtubeVideoId, type HomepageContent } from "@repo/api-client";

const FEATURE_ICONS: LucideIcon[] = [Package, Wallet, ImageIcon, Truck];

/** Short "what we do" block: 4 features on the left, admin-managed YouTube video(s) on the right. */
export function VideoSection({ section }: { section: HomepageContent["videoSection"] }) {
  const videos = section.videos
    .map((v) => ({ ...v, id: youtubeVideoId(v.youtubeUrl) }))
    .filter((v): v is typeof v & { id: string } => Boolean(v.id));
  const [activeIndex, setActiveIndex] = useState(0);
  const [playing, setPlaying] = useState(false);

  if (!section.enabled) return null;
  if (videos.length === 0 && section.features.length === 0) return null;

  const active = videos[Math.min(activeIndex, videos.length - 1)];
  const hasVideo = Boolean(active);

  return (
    <section id="video" className="scroll-mt-20 bg-gray-50 py-10 sm:py-14 border-y border-gray-100">
      <div
        className={`max-w-7xl mx-auto px-4 grid gap-8 lg:gap-12 items-center ${
          hasVideo ? "lg:grid-cols-2" : ""
        }`}
      >
        {/* Text + features */}
        <div className="min-w-0">
          {section.label && <p className="text-sm font-bold text-brand mb-1">{section.label}</p>}
          {section.title && (
            <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 leading-tight">{section.title}</h2>
          )}
          {section.features.length > 0 && (
            <div
              className={`mt-6 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5 ${
                hasVideo ? "" : "lg:grid-cols-4"
              }`}
            >
              {section.features.map((f, i) => {
                const Icon = FEATURE_ICONS[i % FEATURE_ICONS.length];
                return (
                  <div key={i} className="flex gap-3 min-w-0">
                    <span className="shrink-0 w-10 h-10 rounded-xl bg-brand/10 text-brand flex items-center justify-center">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-bold text-gray-900">{f.title}</h3>
                      {f.desc && <p className="text-sm text-gray-500 leading-relaxed mt-0.5">{f.desc}</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Video */}
        {hasVideo && active && (
          <div className="min-w-0">
            <div className="relative aspect-video rounded-2xl overflow-hidden bg-black shadow-xl">
              {playing ? (
                <iframe
                  key={active.id}
                  src={`https://www.youtube-nocookie.com/embed/${active.id}?autoplay=1&rel=0`}
                  title={active.title || "ভিডিও"}
                  className="absolute inset-0 w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setPlaying(true)}
                  className="group absolute inset-0 w-full h-full"
                  aria-label={`ভিডিও চালান: ${active.title || ""}`}
                >
                  <img
                    src={`https://i.ytimg.com/vi/${active.id}/hqdefault.jpg`}
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <span className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors" />
                  <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-11 rounded-xl bg-red-600 group-hover:bg-red-700 flex items-center justify-center shadow-lg transition-colors">
                    <Play className="w-6 h-6 text-white fill-white" />
                  </span>
                  {active.title && (
                    <span className="absolute left-0 right-0 bottom-0 p-3 text-left text-sm font-semibold text-white bg-gradient-to-t from-black/70 to-transparent line-clamp-2">
                      {active.title}
                    </span>
                  )}
                </button>
              )}
            </div>

            {videos.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="ভিডিও তালিকা">
                {videos.map((v, i) => (
                  <button
                    key={`${v.id}-${i}`}
                    type="button"
                    role="tab"
                    aria-selected={i === activeIndex}
                    onClick={() => {
                      setActiveIndex(i);
                      setPlaying(false);
                    }}
                    className={`shrink-0 w-28 sm:w-32 rounded-lg overflow-hidden border-2 transition-colors ${
                      i === activeIndex ? "border-brand" : "border-transparent opacity-80 hover:opacity-100"
                    }`}
                    title={v.title}
                  >
                    <img
                      src={`https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`}
                      alt={v.title || `ভিডিও ${i + 1}`}
                      loading="lazy"
                      className="w-full aspect-video object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {section.caption && <p className="mt-3 text-center text-sm text-gray-500">{section.caption}</p>}
          </div>
        )}
      </div>
    </section>
  );
}
