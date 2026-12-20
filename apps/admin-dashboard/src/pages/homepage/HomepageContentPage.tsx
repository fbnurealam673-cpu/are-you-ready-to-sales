import React, { useEffect, useMemo, useState } from "react";
import { AlertCircle, ExternalLink, LayoutTemplate, Loader2, RotateCcw, Save } from "lucide-react";
import {
  apiClient,
  formatTaka,
  normalizeHomepageContent,
  packagePriceNote,
  packageSavingText,
  youtubeVideoId,
  type HomepageContent,
  type HpCategoryItem,
  type HpChatItem,
  type HpPackage,
  type HpReviewItem,
  type HpStat,
  type HpTextBlock,
  type HpVideoItem,
} from "@repo/api-client";
import { toast } from "@repo/ui";
import {
  ImageField,
  NumberField,
  ObjectListField,
  SectionCard,
  StringListField,
  TextAreaField,
  TextField,
  ToggleField,
} from "./fields";

const parseKeywords = (text: string) =>
  text
    .split(/[,،]/)
    .map((k) => k.trim())
    .filter(Boolean);

/** Comma-separated keywords; keeps the raw text while typing so commas/spaces are not swallowed. */
function KeywordsField({ keywords, onChange }: { keywords: string[]; onChange: (k: string[]) => void }) {
  const [text, setText] = useState(keywords.join(", "));
  useEffect(() => {
    if (parseKeywords(text).join("|") !== keywords.join("|")) setText(keywords.join(", "));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keywords]);
  return (
    <TextField
      label="কি-ওয়ার্ড (কমা দিয়ে আলাদা করুন)"
      value={text}
      onChange={(v) => {
        setText(v);
        onChange(parseKeywords(v));
      }}
      placeholder="যেমন: ডেলিভারি, কুরিয়ার, কত দিন"
      hint="ভিজিটরের লেখায় এই শব্দগুলো থাকলেও এই উত্তর দেবে"
    />
  );
}

type TabId =
  | "general"
  | "slider"
  | "hero"
  | "categories"
  | "video"
  | "sections"
  | "reviews"
  | "stats"
  | "signup"
  | "chatbot";

const TABS: { id: TabId; label: string }[] = [
  { id: "general", label: "সাধারণ তথ্য" },
  { id: "slider", label: "টেক্সট স্লাইডার" },
  { id: "hero", label: "হিরো ব্যানার" },
  { id: "categories", label: "ক্যাটাগরি" },
  { id: "video", label: "ভিডিও সেকশন" },
  { id: "sections", label: "অন্যান্য সেকশন" },
  { id: "reviews", label: "কাস্টমার রিভিউ" },
  { id: "stats", label: "নম্বর সেকশন" },
  { id: "signup", label: "প্যাকেজ পপআপ" },
  { id: "chatbot", label: "চ্যাটবট" },
];

const textBlockList = (
  label: string,
  items: HpTextBlock[],
  onChange: (v: HpTextBlock[]) => void,
  maxItems?: number,
  hint?: string,
) => (
  <ObjectListField<HpTextBlock>
    label={label}
    hint={hint}
    items={items}
    onChange={onChange}
    maxItems={maxItems}
    makeNew={() => ({ title: "", desc: "" })}
    itemTitle={(i) => i.title}
    renderItem={(item, update) => (
      <>
        <TextField label="শিরোনাম" value={item.title} onChange={(v) => update({ title: v })} />
        <TextAreaField label="বিবরণ" rows={2} value={item.desc} onChange={(v) => update({ desc: v })} />
      </>
    )}
  />
);

const statList = (label: string, items: HpStat[], onChange: (v: HpStat[]) => void, maxItems: number) => (
  <ObjectListField<HpStat>
    label={label}
    items={items}
    onChange={onChange}
    maxItems={maxItems}
    makeNew={() => ({ value: "", label: "" })}
    itemTitle={(i) => `${i.value} ${i.label}`}
    renderItem={(item, update) => (
      <div className="grid sm:grid-cols-2 gap-3">
        <TextField label="সংখ্যা / মান" placeholder="যেমন: ৫,০০০+" value={item.value} onChange={(v) => update({ value: v })} />
        <TextField label="লেখা" placeholder="যেমন: রেডি প্রোডাক্ট" value={item.label} onChange={(v) => update({ label: v })} />
      </div>
    )}
  />
);

export default function HomepageContentPage() {
  const token = localStorage.getItem("admin_token") || "";
  const [content, setContent] = useState<HomepageContent | null>(null);
  const [saved, setSaved] = useState<string>("");
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<TabId>("general");

  const load = () => {
    setLoadError(null);
    setContent(null);
    apiClient.cms
      .getHomepage(token)
      .then((res) => {
        const normalized = normalizeHomepageContent(res.content);
        setContent(normalized);
        setSaved(JSON.stringify(normalized));
        setUpdatedAt(res.updatedAt);
      })
      .catch((err) => setLoadError(err?.message || "কন্টেন্ট লোড করা যায়নি"));
  };

  useEffect(load, []); // eslint-disable-line react-hooks/exhaustive-deps

  const dirty = useMemo(() => content !== null && JSON.stringify(content) !== saved, [content, saved]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const set = <K extends keyof HomepageContent>(key: K, patch: Partial<HomepageContent[K]>) =>
    setContent((c) => (c ? { ...c, [key]: { ...c[key], ...patch } } : c));

  const save = async () => {
    if (!content) return;
    // Light checks before saving
    const keys = content.signup.packages.map((p) => p.key.trim());
    if (keys.some((k) => !k)) {
      setTab("signup");
      toast.error("প্রতিটি প্যাকেজের একটি কোড (key) দিন");
      return;
    }
    if (new Set(keys).size !== keys.length) {
      setTab("signup");
      toast.error("দুটি প্যাকেজের কোড (key) একই হতে পারবে না");
      return;
    }
    const badVideo = content.videoSection.videos.find((v) => v.youtubeUrl && !youtubeVideoId(v.youtubeUrl));
    if (badVideo) {
      setTab("video");
      toast.error(`"${badVideo.title || badVideo.youtubeUrl}" — সঠিক YouTube লিংক দিন`);
      return;
    }
    setSaving(true);
    try {
      const res = await apiClient.cms.updateHomepage(content, token);
      const normalized = normalizeHomepageContent(res.content);
      setContent(normalized);
      setSaved(JSON.stringify(normalized));
      setUpdatedAt(res.updatedAt);
      toast.success("সেভ হয়েছে! ওয়েবসাইটে ৩০ সেকেন্ডের মধ্যে পরিবর্তন দেখা যাবে।");
    } catch (err: any) {
      toast.error(err?.message || "সেভ করা যায়নি");
    } finally {
      setSaving(false);
    }
  };

  if (loadError) {
    return (
      <div className="max-w-xl mx-auto mt-10 p-6 rounded-xl border border-rose-200 bg-rose-50 text-rose-800 space-y-3">
        <p className="font-bold flex items-center gap-2">
          <AlertCircle className="w-5 h-5" /> হোমপেজ কন্টেন্ট লোড করা যায়নি
        </p>
        <p className="text-sm">{loadError}</p>
        <button type="button" onClick={load} className="px-4 py-2 rounded-lg bg-rose-600 text-white text-sm font-semibold">
          আবার চেষ্টা করুন
        </button>
      </div>
    );
  }

  if (!content) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-muted-foreground">
        <Loader2 className="w-5 h-5 animate-spin" /> লোড হচ্ছে...
      </div>
    );
  }

  const c = content;

  return (
    <div className="space-y-5 max-w-5xl">
      {/* Header + save bar */}
      <div className="sticky -top-6 z-20 -mx-6 px-6 py-3 bg-background/95 backdrop-blur border-b border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
            <LayoutTemplate className="h-6 w-6 text-primary" /> হোমপেজ কন্টেন্ট
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            ওয়েবসাইটের হোমপেজের সব লেখা, ছবি, ভিডিও, রিভিউ, প্যাকেজ ও চ্যাটবট এখান থেকে পরিবর্তন করুন।
            {updatedAt && ` সর্বশেষ সেভ: ${new Date(updatedAt).toLocaleString("bn-BD")}`}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {dirty && <span className="text-xs font-semibold text-amber-600">সেভ করা হয়নি এমন পরিবর্তন আছে</span>}
          <button
            type="button"
            onClick={() => {
              if (window.confirm("সেভ না করা সব পরিবর্তন বাদ দিতে চান?")) setContent(JSON.parse(saved));
            }}
            disabled={!dirty || saving}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border text-sm font-semibold disabled:opacity-40"
          >
            <RotateCcw className="w-4 h-4" /> বাতিল
          </button>
          <button
            type="button"
            onClick={save}
            disabled={!dirty || saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-bold disabled:opacity-40"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} সেভ করুন
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`shrink-0 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
              tab === t.id ? "bg-primary text-primary-foreground" : "bg-card border border-border text-foreground hover:bg-muted"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ---------- GENERAL ---------- */}
      {tab === "general" && (
        <SectionCard title="সাধারণ তথ্য" desc="ওয়েবসাইটের নাম, লোগো, হেল্পলাইন ও ফুটারের তথ্য">
          <div className="grid sm:grid-cols-2 gap-4">
            <TextField label="ওয়েবসাইটের নাম" value={c.general.siteName} onChange={(v) => set("general", { siteName: v })} />
            <TextField
              label="হেল্পলাইন নম্বর"
              value={c.general.helplinePhone}
              onChange={(v) => set("general", { helplinePhone: v })}
              placeholder="01XXXXXXXXX"
            />
            <TextField
              label="হোয়াটসঅ্যাপ নম্বর"
              value={c.general.whatsappNumber}
              onChange={(v) => set("general", { whatsappNumber: v })}
              placeholder="01XXXXXXXXX"
            />
            <TextField label="সাপোর্ট ইমেইল" value={c.general.supportEmail} onChange={(v) => set("general", { supportEmail: v })} />
            <TextField
              label={'"সব নিয়ম পড়ুন" পেজের লিংক'}
              value={c.general.rulesUrl}
              onChange={(v) => set("general", { rulesUrl: v })}
              placeholder="https://... অথবা /rules"
              hint="খালি রাখলে লিংকটি দেখাবে না"
            />
            <TextField
              label="সেলার ড্যাশবোর্ডের লিংক"
              value={c.general.dashboardUrl}
              onChange={(v) => set("general", { dashboardUrl: v })}
              placeholder="https://..."
              hint="অ্যাকাউন্ট খোলার পর 'আমার ড্যাশবোর্ডে যান' বাটনে এই লিংক খুলবে"
            />
          </div>
          <ImageField label="লোগো" value={c.general.logoUrl} onChange={(v) => set("general", { logoUrl: v })} />
          <TextAreaField label="ঠিকানা" rows={2} value={c.general.address} onChange={(v) => set("general", { address: v })} />
          <TextAreaField
            label="ফুটারের পরিচিতি লেখা"
            value={c.general.footerAbout}
            onChange={(v) => set("general", { footerAbout: v })}
          />
          <TextField label="কপিরাইট লেখা" value={c.general.copyrightText} onChange={(v) => set("general", { copyrightText: v })} />
        </SectionCard>
      )}

      {/* ---------- SLIDER ---------- */}
      {tab === "slider" && (
        <SectionCard title="টেক্সট স্লাইডার" desc="হেডারের নিচের হলুদ পট্টিতে একটার পর একটা লেখা ঘুরে ঘুরে দেখাবে">
          <ToggleField label="স্লাইডার দেখাবে" checked={c.slider.enabled} onChange={(v) => set("slider", { enabled: v })} />
          <NumberField
            label="প্রতিটি লেখা কত সেকেন্ড দেখাবে"
            min={2}
            max={30}
            value={c.slider.intervalSeconds}
            onChange={(v) => set("slider", { intervalSeconds: v })}
          />
          <StringListField
            label="স্লাইডারের লেখাগুলো"
            items={c.slider.items}
            onChange={(v) => set("slider", { items: v })}
            placeholder="যেমন: ফ্রিতে প্রোডাক্ট নিয়ে বিজনেস করতে পারবেন আপনি"
          />
        </SectionCard>
      )}

      {/* ---------- HERO ---------- */}
      {tab === "hero" && (
        <SectionCard title="হিরো ব্যানার" desc="হোমপেজের সবচেয়ে উপরের বড় অংশ">
          <TextField label="ছোট ব্যাজ লেখা" value={c.hero.badge} onChange={(v) => set("hero", { badge: v })} />
          <div className="grid sm:grid-cols-3 gap-3">
            <TextField label="শিরোনাম (শুরু)" value={c.hero.titleBefore} onChange={(v) => set("hero", { titleBefore: v })} />
            <TextField
              label="শিরোনাম (রঙিন অংশ)"
              value={c.hero.titleHighlight}
              onChange={(v) => set("hero", { titleHighlight: v })}
            />
            <TextField label="শিরোনাম (শেষ)" value={c.hero.titleAfter} onChange={(v) => set("hero", { titleAfter: v })} />
          </div>
          <TextAreaField label="বিবরণ" value={c.hero.description} onChange={(v) => set("hero", { description: v })} />
          <div className="grid sm:grid-cols-2 gap-3">
            <TextField label="প্রথম বাটনের লেখা" value={c.hero.primaryButton} onChange={(v) => set("hero", { primaryButton: v })} />
            <TextField
              label="দ্বিতীয় বাটনের লেখা (অ্যাকাউন্ট খুলুন)"
              value={c.hero.secondaryButton}
              onChange={(v) => set("hero", { secondaryButton: v })}
            />
          </div>
          <StringListField
            label="বিশ্বাসযোগ্যতার ছোট লেখাগুলো (সর্বোচ্চ ৪টি দেখানো ভালো)"
            items={c.hero.trustBadges}
            onChange={(v) => set("hero", { trustBadges: v })}
          />
        </SectionCard>
      )}

      {/* ---------- CATEGORIES ---------- */}
      {tab === "categories" && (
        <SectionCard
          title="ক্যাটাগরি"
          desc="ডেস্কটপে প্রতি লাইনে ৬টি করে ২ লাইনে প্রথম ১২টি দেখাবে। ১২টির বেশি থাকলে 'আরও দেখুন' চাপলে বাকিগুলো খুলবে।"
        >
          <div className="grid sm:grid-cols-2 gap-3">
            <TextField label="সেকশনের শিরোনাম" value={c.categories.title} onChange={(v) => set("categories", { title: v })} />
            <TextField
              label="'আরও দেখুন' বাটনের লেখা"
              value={c.categories.seeMoreLabel}
              onChange={(v) => set("categories", { seeMoreLabel: v })}
            />
          </div>
          <TextField label="ছোট বিবরণ" value={c.categories.subtitle} onChange={(v) => set("categories", { subtitle: v })} />
          <ObjectListField<HpCategoryItem>
            label="ক্যাটাগরি কার্ডসমূহ"
            items={c.categories.items}
            onChange={(v) => set("categories", { items: v })}
            maxItems={60}
            makeNew={() => ({ name: "", image: "", filter: "" })}
            itemTitle={(i) => i.name}
            addLabel="নতুন ক্যাটাগরি"
            renderItem={(item, update) => (
              <>
                <div className="grid sm:grid-cols-2 gap-3">
                  <TextField label="নাম" value={item.name} onChange={(v) => update({ name: v })} />
                  <TextField
                    label="প্রোডাক্ট ফিল্টার (ক্যাটাগরির নাম)"
                    value={item.filter}
                    onChange={(v) => update({ filter: v })}
                    hint="কার্ডে চাপ দিলে যে ক্যাটাগরির প্রোডাক্ট দেখাবে (প্রোডাক্ট ক্যাটাগরির নামের অংশ)। খালি = সব প্রোডাক্ট"
                  />
                </div>
                <ImageField label="ছবি" value={item.image} onChange={(v) => update({ image: v })} />
              </>
            )}
          />
        </SectionCard>
      )}

      {/* ---------- VIDEO ---------- */}
      {tab === "video" && (
        <SectionCard title="ভিডিও সেকশন" desc="হোমপেজে ছোট একটি সেকশন — বাম পাশে ৪টি সুবিধা, ডান পাশে YouTube ভিডিও">
          <ToggleField
            label="ভিডিও সেকশন দেখাবে"
            checked={c.videoSection.enabled}
            onChange={(v) => set("videoSection", { enabled: v })}
          />
          <div className="grid sm:grid-cols-2 gap-3">
            <TextField label="ছোট লেবেল" value={c.videoSection.label} onChange={(v) => set("videoSection", { label: v })} />
            <TextField label="শিরোনাম" value={c.videoSection.title} onChange={(v) => set("videoSection", { title: v })} />
          </div>
          <TextField
            label="ভিডিওর নিচের লেখা"
            value={c.videoSection.caption}
            onChange={(v) => set("videoSection", { caption: v })}
          />
          <ObjectListField<HpVideoItem>
            label="ভিডিওসমূহ (YouTube)"
            hint="প্রথম ভিডিওটি বড় করে দেখাবে; একাধিক ভিডিও থাকলে নিচে ছোট ছবি থেকে বেছে নেওয়া যাবে।"
            items={c.videoSection.videos}
            onChange={(v) => set("videoSection", { videos: v })}
            maxItems={20}
            makeNew={() => ({ title: "", youtubeUrl: "" })}
            itemTitle={(i) => i.title || i.youtubeUrl}
            addLabel="নতুন ভিডিও"
            renderItem={(item, update) => {
              const id = youtubeVideoId(item.youtubeUrl);
              return (
                <>
                  <TextField label="ভিডিওর নাম" value={item.title} onChange={(v) => update({ title: v })} />
                  <TextField
                    label="YouTube লিংক"
                    value={item.youtubeUrl}
                    onChange={(v) => update({ youtubeUrl: v })}
                    placeholder="https://www.youtube.com/watch?v=..."
                    hint={
                      item.youtubeUrl
                        ? id
                          ? "✓ সঠিক YouTube লিংক"
                          : "✗ লিংকটি সঠিক নয় — YouTube ভিডিওর লিংক দিন"
                        : undefined
                    }
                  />
                  {id && (
                    <img
                      src={`https://i.ytimg.com/vi/${id}/mqdefault.jpg`}
                      alt=""
                      className="w-40 rounded-lg border border-border"
                    />
                  )}
                </>
              );
            }}
          />
          {textBlockList("সুবিধাগুলো (বাম পাশে)", c.videoSection.features, (v) => set("videoSection", { features: v }), 6)}
        </SectionCard>
      )}

      {/* ---------- OTHER SECTIONS ---------- */}
      {tab === "sections" && (
        <div className="space-y-5">
          <SectionCard title="পেমেন্ট ও ডেলিভারি পার্টনার">
            <ToggleField label="দেখাবে" checked={c.partners.enabled} onChange={(v) => set("partners", { enabled: v })} />
            <TextField label="শিরোনাম" value={c.partners.title} onChange={(v) => set("partners", { title: v })} />
            <StringListField label="পার্টনারদের নাম" items={c.partners.items} onChange={(v) => set("partners", { items: v })} />
          </SectionCard>

          <SectionCard title="কেন আমাদের বেছে নেবেন">
            <TextField label="শিরোনাম" value={c.whyUs.title} onChange={(v) => set("whyUs", { title: v })} />
            <TextField label="ছোট বিবরণ" value={c.whyUs.subtitle} onChange={(v) => set("whyUs", { subtitle: v })} />
            {textBlockList("কার্ডসমূহ", c.whyUs.items, (v) => set("whyUs", { items: v }), 8)}
          </SectionCard>

          <SectionCard title="কিভাবে কাজ করে (ধাপসমূহ)">
            <TextField label="শিরোনাম" value={c.howItWorks.title} onChange={(v) => set("howItWorks", { title: v })} />
            <TextField label="ছোট বিবরণ" value={c.howItWorks.subtitle} onChange={(v) => set("howItWorks", { subtitle: v })} />
            {textBlockList("ধাপসমূহ", c.howItWorks.steps, (v) => set("howItWorks", { steps: v }), 10)}
          </SectionCard>

          <SectionCard title="প্রোডাক্ট সেকশনের শিরোনাম">
            <div className="grid sm:grid-cols-2 gap-3">
              <TextField label="নতুন পণ্য — শিরোনাম" value={c.products.newTitle} onChange={(v) => set("products", { newTitle: v })} />
              <TextField
                label="প্রোডাক্ট তালিকা — শিরোনাম"
                value={c.products.catalogTitle}
                onChange={(v) => set("products", { catalogTitle: v })}
              />
            </div>
            <TextField label="নতুন পণ্য — বিবরণ" value={c.products.newSubtitle} onChange={(v) => set("products", { newSubtitle: v })} />
            <TextField
              label="প্রোডাক্ট তালিকা — বিবরণ"
              value={c.products.catalogSubtitle}
              onChange={(v) => set("products", { catalogSubtitle: v })}
            />
            <TextField
              label="'আরও দেখুন' বাটনের লেখা"
              value={c.products.seeMoreLabel}
              onChange={(v) => set("products", { seeMoreLabel: v })}
            />
          </SectionCard>

          <SectionCard title="প্রশ্নোত্তর (FAQ)" desc="প্রশ্ন ও উত্তরগুলো বাম মেনুর 'প্রশ্নোত্তর (FAQ)' পেজ থেকে যোগ/পরিবর্তন করুন।">
            <ToggleField label="প্রশ্নোত্তর সেকশন দেখাবে" checked={c.faq.enabled} onChange={(v) => set("faq", { enabled: v })} />
            <TextField label="শিরোনাম" value={c.faq.title} onChange={(v) => set("faq", { title: v })} />
          </SectionCard>

          <SectionCard title="নিচের বড় ব্যানার (CTA)">
            <TextField label="শিরোনাম" value={c.cta.title} onChange={(v) => set("cta", { title: v })} hint="খালি রাখলে ব্যানারটি দেখাবে না" />
            <TextField label="বিবরণ" value={c.cta.subtitle} onChange={(v) => set("cta", { subtitle: v })} />
            <TextField label="বাটনের লেখা" value={c.cta.button} onChange={(v) => set("cta", { button: v })} />
          </SectionCard>
        </div>
      )}

      {/* ---------- REVIEWS ---------- */}
      {tab === "reviews" && (
        <SectionCard
          title="কাস্টমার রিভিউ"
          desc="আসল সেলার/কাস্টমারদের ছবি ও মন্তব্য যোগ করুন। কোনো রিভিউ না থাকলে সেকশনটি দেখাবে না।"
        >
          <ToggleField label="রিভিউ সেকশন দেখাবে" checked={c.reviews.enabled} onChange={(v) => set("reviews", { enabled: v })} />
          <div className="grid sm:grid-cols-2 gap-3">
            <TextField label="শিরোনাম" value={c.reviews.title} onChange={(v) => set("reviews", { title: v })} />
            <TextField label="ছোট বিবরণ" value={c.reviews.subtitle} onChange={(v) => set("reviews", { subtitle: v })} />
          </div>
          <ObjectListField<HpReviewItem>
            label="রিভিউসমূহ"
            items={c.reviews.items}
            onChange={(v) => set("reviews", { items: v })}
            maxItems={50}
            makeNew={() => ({ name: "", role: "সক্রিয় সেলার", image: "", rating: 5, comment: "" })}
            itemTitle={(i) => i.name}
            addLabel="নতুন রিভিউ"
            renderItem={(item, update) => (
              <>
                <div className="grid sm:grid-cols-3 gap-3">
                  <TextField label="নাম" value={item.name} onChange={(v) => update({ name: v })} />
                  <TextField label="পরিচয়" value={item.role} onChange={(v) => update({ role: v })} placeholder="যেমন: সক্রিয় সেলার" />
                  <NumberField label="রেটিং (১-৫ তারকা)" min={1} max={5} value={item.rating} onChange={(v) => update({ rating: v })} />
                </div>
                <ImageField label="ছবি" value={item.image} onChange={(v) => update({ image: v })} />
                <TextAreaField label="মন্তব্য" rows={4} value={item.comment} onChange={(v) => update({ comment: v })} />
              </>
            )}
          />
        </SectionCard>
      )}

      {/* ---------- STATS ---------- */}
      {tab === "stats" && (
        <SectionCard title="নম্বর সেকশন" desc="ফুটারের ঠিক উপরে কালো পট্টিতে সংখ্যাগুলো দেখাবে (সর্বোচ্চ ৬টি এক লাইনে ভালো দেখায়)">
          <ToggleField label="নম্বর সেকশন দেখাবে" checked={c.stats.enabled} onChange={(v) => set("stats", { enabled: v })} />
          {statList("সংখ্যাগুলো", c.stats.items, (v) => set("stats", { items: v }), 12)}
        </SectionCard>
      )}

      {/* ---------- SIGNUP / PACKAGES ---------- */}
      {tab === "signup" && (
        <div className="space-y-5">
          <SectionCard
            title="প্যাকেজসমূহ"
            desc="'অ্যাকাউন্ট খুলুন' চাপলে যে পপআপ আসে, সেখানে এই প্যাকেজগুলো দেখাবে। কেউ প্যাকেজ বেছে অ্যাকাউন্ট খুললে 'প্যাকেজ রিকোয়েস্ট' পেজে দেখা যাবে।"
          >
            <ObjectListField<HpPackage>
              label="প্যাকেজ"
              items={c.signup.packages}
              onChange={(v) => set("signup", { packages: v })}
              maxItems={12}
              makeNew={() => ({
                key: `package-${Date.now().toString(36)}`,
                name: "",
                price: 0,
                months: 1,
                priceNote: "",
                summary: "",
                savingText: "",
                badge: "",
                details: [],
              })}
              itemTitle={(p) => `${p.name} — ${formatTaka(p.price)}`}
              addLabel="নতুন প্যাকেজ"
              renderItem={(p, update) => (
                <>
                  <div className="grid sm:grid-cols-3 gap-3">
                    <TextField label="প্যাকেজের নাম" value={p.name} onChange={(v) => update({ name: v })} />
                    <NumberField label="দাম (টাকা)" value={p.price} onChange={(v) => update({ price: v })} hint="০ = ফ্রি" />
                    <NumberField
                      label="মেয়াদ (মাস)"
                      value={p.months}
                      max={120}
                      onChange={(v) => update({ months: v })}
                      hint="০ = সবসময়ের জন্য"
                    />
                  </div>
                  <div className="grid sm:grid-cols-3 gap-3">
                    <TextField
                      label="দামের পাশের লেখা (ঐচ্ছিক)"
                      value={p.priceNote}
                      onChange={(v) => update({ priceNote: v })}
                      hint={`খালি রাখলে: "${packagePriceNote({ ...p, priceNote: "" })}"`}
                    />
                    <TextField
                      label="সাশ্রয়ের লেখা (ঐচ্ছিক)"
                      value={p.savingText}
                      onChange={(v) => update({ savingText: v })}
                      hint={(() => {
                        const auto = packageSavingText({ ...p, savingText: "" }, c.signup.packages);
                        return auto ? `খালি রাখলে: "${auto}"` : "খালি রাখলে কিছু দেখাবে না";
                      })()}
                    />
                    <TextField label="ব্যাজ (ঐচ্ছিক)" value={p.badge} onChange={(v) => update({ badge: v })} placeholder="যেমন: সবচেয়ে লাভজনক" />
                  </div>
                  <TextField label="ছোট বিবরণ" value={p.summary} onChange={(v) => update({ summary: v })} />
                  <StringListField
                    label="'বিস্তারিত দেখুন' এ যা দেখাবে"
                    items={p.details}
                    onChange={(v) => update({ details: v })}
                  />
                  <TextField
                    label="প্যাকেজ কোড (key)"
                    value={p.key}
                    onChange={(v) => update({ key: v.replace(/\s+/g, "-").slice(0, 60) })}
                    hint="ইংরেজিতে ছোট একটি কোড, প্রতিটি প্যাকেজের আলাদা। একবার সেট করার পর না বদলানোই ভালো।"
                  />
                </>
              )}
            />
            <TextField
              label="পপআপ খুললে যে প্যাকেজ আগে থেকে বাছাই করা থাকবে (কোড)"
              value={c.signup.defaultPackageKey}
              onChange={(v) => set("signup", { defaultPackageKey: v })}
              hint={`বর্তমান কোডগুলো: ${c.signup.packages.map((p) => p.key).join(", ")}`}
            />
            <TextAreaField
              label="প্যাকেজের নিচের ছোট নোট"
              rows={2}
              value={c.signup.note}
              onChange={(v) => set("signup", { note: v })}
            />
          </SectionCard>

          <SectionCard title="পপআপের লেখা" desc="বাম পাশের কালো অংশ (ডেস্কটপে দেখা যায়) ও শিরোনাম">
            <div className="grid sm:grid-cols-2 gap-3">
              <TextField label="ব্যাজ" value={c.signup.badge} onChange={(v) => set("signup", { badge: v })} />
              <TextField label="শিরোনাম (ডান পাশে)" value={c.signup.title} onChange={(v) => set("signup", { title: v })} />
            </div>
            <TextField label="প্যাকেজ অংশের শিরোনাম" value={c.signup.packagesTitle} onChange={(v) => set("signup", { packagesTitle: v })} />
            <TextAreaField label="বড় শিরোনাম (বাম পাশে)" rows={2} value={c.signup.headline} onChange={(v) => set("signup", { headline: v })} />
            <TextAreaField label="বিবরণ" rows={2} value={c.signup.description} onChange={(v) => set("signup", { description: v })} />
            <StringListField label="ছোট চিপগুলো" items={c.signup.chips} onChange={(v) => set("signup", { chips: v })} />
            {statList("সংখ্যাগুলো (সর্বোচ্চ ৪টি)", c.signup.stats, (v) => set("signup", { stats: v }), 4)}
          </SectionCard>
        </div>
      )}

      {/* ---------- CHATBOT ---------- */}
      {tab === "chatbot" && (
        <SectionCard
          title="চ্যাটবট"
          desc="ওয়েবসাইটের ডান কোণার চ্যাট বাটন। ভিজিটর প্রশ্ন লিখলে নিচের প্রশ্ন ও কি-ওয়ার্ড মিলিয়ে উত্তর দেবে; না মিললে 'উত্তর না পেলে' লেখাটি ও হেল্পলাইন দেখাবে।"
        >
          <ToggleField label="চ্যাটবট চালু" checked={c.chatbot.enabled} onChange={(v) => set("chatbot", { enabled: v })} />
          <div className="grid sm:grid-cols-2 gap-3">
            <TextField label="চ্যাটবটের নাম" value={c.chatbot.botName} onChange={(v) => set("chatbot", { botName: v })} />
            <TextField
              label="লেখার ঘরের লেখা"
              value={c.chatbot.placeholder}
              onChange={(v) => set("chatbot", { placeholder: v })}
            />
          </div>
          <TextAreaField label="স্বাগত বার্তা" value={c.chatbot.welcome} onChange={(v) => set("chatbot", { welcome: v })} />
          <TextAreaField label="উত্তর না পেলে যা বলবে" value={c.chatbot.fallback} onChange={(v) => set("chatbot", { fallback: v })} />
          <ObjectListField<HpChatItem>
            label="প্রশ্ন ও উত্তর"
            hint="প্রথম ৪টি প্রশ্ন চ্যাটে বাটন হিসেবেও দেখাবে।"
            items={c.chatbot.items}
            onChange={(v) => set("chatbot", { items: v })}
            maxItems={200}
            makeNew={() => ({ question: "", answer: "", keywords: [] })}
            itemTitle={(i) => i.question}
            addLabel="নতুন প্রশ্ন-উত্তর"
            renderItem={(item, update) => (
              <>
                <TextField label="প্রশ্ন" value={item.question} onChange={(v) => update({ question: v })} />
                <TextAreaField label="উত্তর" rows={3} value={item.answer} onChange={(v) => update({ answer: v })} />
                <KeywordsField keywords={item.keywords} onChange={(k) => update({ keywords: k })} />
              </>
            )}
          />
        </SectionCard>
      )}

      <p className="text-xs text-muted-foreground flex items-center gap-1.5">
        <ExternalLink className="w-3.5 h-3.5" /> সেভ করার পর ওয়েবসাইট রিফ্রেশ করলে পরিবর্তন দেখা যাবে (সর্বোচ্চ ৩০ সেকেন্ড লাগতে পারে)।
      </p>

    </div>
  );
}
