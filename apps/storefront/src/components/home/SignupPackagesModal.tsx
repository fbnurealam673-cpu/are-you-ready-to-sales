"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  Loader2,
  TrendingDown,
  X,
} from "lucide-react";
import {
  formatTaka,
  fromBanglaDigits,
  packagePriceNote,
  packageSavingText,
  phoneHref,
  toBanglaDigits,
  type HomepageContent,
  type HpPackage,
} from "@repo/api-client";
import type { ResellerUser } from "../wholesale/types";
import { useBodyScrollLock } from "./hooks";

interface SignupPackagesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenLogin: () => void;
  /** Called once the account exists (so the page shows the user as signed in). */
  onSignedUp: (user: ResellerUser, token: string) => void;
  content: HomepageContent;
  /** Present when the visitor is already signed in. */
  currentUser: ResellerUser | null;
}

type Step = 1 | 2 | 3 | 4;

const STEPS = [
  { n: 1, label: "প্যাকেজ" },
  { n: 2, label: "আপনার তথ্য" },
  { n: 3, label: "শপের তথ্য" },
] as const;

const SLUG_RE = /^[a-z0-9]([a-z0-9-]{1,28}[a-z0-9])?$/;

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 30);
}

function readToken(): string | null {
  try {
    return localStorage.getItem("wholesale_token") || localStorage.getItem("student_token");
  } catch {
    return null;
  }
}

async function readError(res: Response, fallback: string): Promise<string> {
  try {
    const data = await res.json();
    const msg = Array.isArray(data?.message) ? data.message.join(", ") : data?.message;
    return typeof msg === "string" && msg ? msg : fallback;
  } catch {
    return fallback;
  }
}

export function SignupPackagesModal({
  isOpen,
  onClose,
  onOpenLogin,
  onSignedUp,
  content,
  currentUser,
}: SignupPackagesModalProps) {
  const signup = content.signup;
  const packages = signup.packages;
  const general = content.general;
  useBodyScrollLock(isOpen);

  const [step, setStep] = useState<Step>(1);
  const [selectedKey, setSelectedKey] = useState<string>("");
  const [openDetails, setOpenDetails] = useState<string | null>(null);

  // Step 2
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Step 3
  const [shopName, setShopName] = useState("");
  const [shopSlug, setShopSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [slugStatus, setSlugStatus] = useState<"idle" | "checking" | "ok" | "taken">("idle");
  const [slugReason, setSlugReason] = useState("");
  const [agree, setAgree] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  // Remember what is already done so a retry does not repeat it.
  const progress = useRef<{ token: string | null; storeDone: boolean }>({ token: null, storeDone: false });
  const scrollRef = useRef<HTMLDivElement>(null);

  const selected: HpPackage | undefined = useMemo(
    () => packages.find((p) => p.key === selectedKey) ?? packages[0],
    [packages, selectedKey],
  );

  // Reset when (re)opened
  useEffect(() => {
    if (!isOpen) return;
    const preferred = packages.find((p) => p.key === signup.defaultPackageKey) ?? packages[0];
    setSelectedKey(preferred?.key ?? "");
    setStep(1);
    setError(null);
    setOpenDetails(null);
    progress.current = { token: currentUser ? readToken() : null, storeDone: false };
    if (currentUser) {
      setFullName(currentUser.fullName || "");
      setEmail(currentUser.email || "");
      setPhone(currentUser.phone || "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose, submitting]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [step]);

  // Live shop-link availability check
  useEffect(() => {
    if (step !== 3) return;
    const slug = shopSlug.trim();
    if (!slug) {
      setSlugStatus("idle");
      setSlugReason("");
      return;
    }
    if (!SLUG_RE.test(slug)) {
      setSlugStatus("taken");
      setSlugReason("লিংকে ৩-৩০টি ইংরেজি ছোট হাতের অক্ষর, সংখ্যা বা ড্যাশ (-) দিন");
      return;
    }
    setSlugStatus("checking");
    const ctrl = new AbortController();
    const id = window.setTimeout(async () => {
      try {
        const res = await fetch(`/api/v1/stores/check-slug?slug=${encodeURIComponent(slug)}`, {
          signal: ctrl.signal,
        });
        const data = await res.json();
        if (data?.available) {
          setSlugStatus("ok");
          setSlugReason("");
        } else {
          setSlugStatus("taken");
          setSlugReason("এই লিংকটি আগেই নেওয়া হয়েছে, অন্য একটি দিন");
        }
      } catch (e: any) {
        if (e?.name !== "AbortError") {
          setSlugStatus("idle");
          setSlugReason("");
        }
      }
    }, 450);
    return () => {
      ctrl.abort();
      window.clearTimeout(id);
    };
  }, [shopSlug, step]);

  if (!isOpen || !selected) return null;

  const isLoggedIn = Boolean(currentUser && progress.current.token);

  const validateStep2 = (): string | null => {
    if (isLoggedIn) return null;
    if (fullName.trim().length < 2) return "আপনার পূর্ণ নাম দিন";
    const digits = fromBanglaDigits(phone).replace(/[\s-]/g, "");
    if (!/^(\+?88)?01[3-9]\d{8}$/.test(digits)) return "সঠিক মোবাইল নম্বর দিন (যেমন: ০১৭XXXXXXXX)";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return "সঠিক ইমেইল দিন";
    if (password.length < 8) return "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে";
    return null;
  };

  const goNext = () => {
    setError(null);
    if (step === 1) {
      setStep(2);
    } else if (step === 2) {
      const err = validateStep2();
      if (err) {
        setError(err);
        return;
      }
      setStep(3);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (shopName.trim().length < 2) {
      setError("শপের নাম দিন");
      return;
    }
    if (!SLUG_RE.test(shopSlug.trim())) {
      setError("সঠিক শপ লিংক দিন (৩-৩০টি ইংরেজি ছোট হাতের অক্ষর, সংখ্যা বা ড্যাশ)");
      return;
    }
    if (slugStatus === "taken") {
      setError(slugReason || "এই শপ লিংকটি নেওয়া যাবে না");
      return;
    }
    if (!agree) {
      setError("নিয়মাবলী মেনে নিতে টিক চিহ্ন দিন");
      return;
    }

    setSubmitting(true);
    try {
      // 1. Create the account (skipped when already signed in / already done)
      let token = progress.current.token;
      if (!token) {
        const res = await fetch("/api/v1/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fullName: fullName.trim(),
            email: email.trim().toLowerCase(),
            phone: fromBanglaDigits(phone).replace(/[\s-]/g, ""),
            password,
          }),
        });
        if (!res.ok) {
          if (res.status === 409) {
            setStep(2);
            throw new Error("এই ইমেইল দিয়ে আগেই অ্যাকাউন্ট খোলা আছে। লগিন করুন অথবা অন্য ইমেইল দিন।");
          }
          throw new Error(await readError(res, "অ্যাকাউন্ট খোলা যায়নি। আবার চেষ্টা করুন।"));
        }
        const data = await res.json();
        token = data.accessToken as string;
        progress.current.token = token;
        try {
          localStorage.setItem("wholesale_token", token);
          localStorage.setItem("student_token", token);
          localStorage.setItem("wholesale_user", JSON.stringify(data.user));
        } catch {
          /* storage unavailable — the session still works for this page */
        }
        onSignedUp(data.user as ResellerUser, token);
      }

      // 2. Create the shop
      if (!progress.current.storeDone) {
        const res = await fetch("/api/v1/stores", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ storeName: shopName.trim(), slug: shopSlug.trim().toLowerCase() }),
        });
        if (!res.ok) {
          const msg = await readError(res, "");
          const alreadyHasShop = res.status === 409 && /already have/i.test(msg);
          if (!alreadyHasShop) {
            if (res.status === 409) {
              setSlugStatus("taken");
              throw new Error("এই শপ লিংকটি আগেই নেওয়া হয়েছে, অন্য একটি দিন");
            }
            if (res.status === 403) {
              throw new Error("এই অ্যাকাউন্ট দিয়ে শপ খোলা যাবে না। হেল্পলাইনে যোগাযোগ করুন।");
            }
            throw new Error(msg || "শপ তৈরি করা যায়নি। আবার চেষ্টা করুন।");
          }
        }
        progress.current.storeDone = true;
      }

      // 3. Record the chosen package for the admin team
      const res = await fetch("/api/v1/package-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          packageKey: selected.key,
          shopName: shopName.trim(),
          shopSlug: shopSlug.trim().toLowerCase(),
        }),
      });
      if (!res.ok) {
        throw new Error(await readError(res, "প্যাকেজটি সেভ করা যায়নি। আবার \"একাউন্ট খুলুন\" চাপুন।"));
      }

      setStep(4);
    } catch (err: any) {
      setError(err?.message || "কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setSubmitting(false);
    }
  };

  const nextLabel = step === 1 ? "পরের ধাপ: আপনার তথ্য" : "পরের ধাপ: শপের তথ্য";
  const tel = phoneHref(general.helplinePhone);
  const inputCls =
    "w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-base sm:text-sm text-gray-900 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";

  return (
    <div
      className="fixed inset-0 z-[60] bg-slate-950/70 backdrop-blur-sm flex items-stretch sm:items-center justify-center sm:p-4 animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="signup-title"
      onClick={() => !submitting && onClose()}
    >
      <div
        className="relative w-full max-w-6xl bg-white sm:rounded-3xl shadow-2xl overflow-hidden flex h-[100dvh] sm:h-[min(92dvh,860px)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left dark panel (desktop) */}
        <aside className="hidden lg:flex lg:w-[42%] bg-[#141414] text-white p-10 flex-col">
          {signup.badge && (
            <span className="self-start px-4 py-1.5 rounded-full border border-white/40 text-sm font-semibold">
              {signup.badge}
            </span>
          )}
          <h2 className="mt-8 text-4xl font-bold leading-[1.25]">{signup.headline}</h2>
          {signup.description && <p className="mt-6 text-lg text-slate-300 leading-relaxed">{signup.description}</p>}
          {signup.chips.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-2.5">
              {signup.chips.map((c, i) => (
                <span key={i} className="px-3.5 py-2 rounded-lg bg-white/10 text-sm font-medium">
                  {c}
                </span>
              ))}
            </div>
          )}
          {signup.stats.length > 0 && (
            <div className="mt-8 pt-8 border-t border-white/15 grid grid-cols-3 gap-4">
              {signup.stats.map((s, i) => (
                <div key={i} className="min-w-0">
                  <p className="text-2xl font-bold">{s.value}</p>
                  <p className="text-sm text-slate-400 mt-1">{s.label}</p>
                </div>
              ))}
            </div>
          )}
          <div className="mt-auto pt-8 text-sm text-slate-400 flex flex-wrap gap-x-2 gap-y-1">
            {general.helplinePhone && (
              <span>
                হেল্পলাইন{" "}
                {tel ? (
                  <a href={tel} className="text-white underline underline-offset-2">
                    {toBanglaDigits(general.helplinePhone)}
                  </a>
                ) : (
                  toBanglaDigits(general.helplinePhone)
                )}
              </span>
            )}
            {general.rulesUrl && (
              <>
                <span aria-hidden="true">·</span>
                <a href={general.rulesUrl} target="_blank" rel="noopener noreferrer" className="text-white underline underline-offset-2">
                  সব নিয়ম পড়ুন
                </a>
              </>
            )}
          </div>
        </aside>

        {/* Right: steps */}
        <div ref={scrollRef} className="flex-1 min-w-0 overflow-y-auto bg-[#fafaf8]">
          <div className="max-w-2xl mx-auto px-4 sm:px-8 py-5 sm:py-8">
            {/* Top bar */}
            <div className="flex items-center justify-between gap-3">
              <span className="text-xl font-bold text-brand truncate">{general.siteName}</span>
              <div className="flex items-center gap-2 shrink-0">
                {!currentUser && step !== 4 && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenLogin();
                    }}
                    className="px-4 py-2 rounded-xl border border-gray-300 bg-white text-sm font-semibold hover:border-brand hover:text-brand"
                  >
                    লগিন
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  disabled={submitting}
                  aria-label="বন্ধ করুন"
                  className="w-10 h-10 rounded-xl hover:bg-gray-200/70 text-gray-500 flex items-center justify-center disabled:opacity-40"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {step === 4 ? (
              <SuccessView
                pkg={selected}
                content={content}
                onClose={onClose}
              />
            ) : (
              <>
                <h1 id="signup-title" className="mt-4 text-2xl sm:text-3xl font-bold text-center text-gray-900">
                  {signup.title}
                </h1>

                {/* Stepper */}
                <ol className="mt-6 flex items-start justify-center gap-2 sm:gap-4" aria-label="ধাপসমূহ">
                  {STEPS.map((s, i) => {
                    const done = step > s.n;
                    const current = step === s.n;
                    return (
                      <li key={s.n} className="flex items-start gap-2 sm:gap-4">
                        <div className="flex flex-col items-center w-20 sm:w-24">
                          <span
                            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 ${
                              current
                                ? "bg-brand border-brand text-white"
                                : done
                                ? "bg-brand/10 border-brand text-brand"
                                : "bg-white border-gray-300 text-gray-500"
                            }`}
                            aria-current={current ? "step" : undefined}
                          >
                            {done ? <Check className="w-4 h-4" /> : toBanglaDigits(s.n)}
                          </span>
                          <span
                            className={`mt-1.5 text-xs sm:text-sm text-center ${
                              current ? "font-bold text-gray-900" : "text-gray-500"
                            }`}
                          >
                            {s.label}
                          </span>
                        </div>
                        {i < STEPS.length - 1 && <span className="mt-4 w-6 sm:w-12 h-px bg-gray-300" aria-hidden="true" />}
                      </li>
                    );
                  })}
                </ol>

                {error && (
                  <div role="alert" className="mt-6 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
                    {error}
                  </div>
                )}

                {/* STEP 1: packages */}
                {step === 1 && (
                  <div className="mt-7">
                    <h2 className="text-lg font-bold text-gray-900">{signup.packagesTitle}</h2>
                    <div className="mt-3 grid sm:grid-cols-2 gap-3 items-start" role="radiogroup" aria-label={signup.packagesTitle}>
                      {packages.map((p) => {
                        const active = p.key === selected.key;
                        const saving = packageSavingText(p, packages);
                        const detailsOpen = openDetails === p.key;
                        return (
                          <div
                            key={p.key}
                            role="radio"
                            aria-checked={active}
                            tabIndex={0}
                            onClick={() => setSelectedKey(p.key)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                setSelectedKey(p.key);
                              }
                            }}
                            className={`text-left rounded-2xl border-2 p-4 cursor-pointer transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${
                              active ? "border-brand bg-brand/5" : "border-gray-200 bg-white hover:border-gray-300"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-bold text-gray-900">{p.name}</p>
                              {p.badge && (
                                <span className="shrink-0 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                                  {p.badge}
                                </span>
                              )}
                            </div>
                            <p className="mt-2 flex items-baseline gap-2 flex-wrap">
                              <span className="text-2xl font-bold text-gray-900">{formatTaka(p.price)}</span>
                              <span className="text-sm text-gray-500">{packagePriceNote(p)}</span>
                            </p>
                            {saving && (
                              <p className="mt-1 text-sm font-semibold text-rose-600 flex items-center gap-1">
                                <TrendingDown className="w-4 h-4 shrink-0" /> {saving}
                              </p>
                            )}
                            {p.summary && <p className="mt-1.5 text-sm text-gray-600 leading-snug">{p.summary}</p>}
                            {p.details.length > 0 && (
                              <>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOpenDetails(detailsOpen ? null : p.key);
                                  }}
                                  aria-expanded={detailsOpen}
                                  className="mt-3 inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-brand/40 text-brand text-sm font-semibold hover:bg-brand/5"
                                >
                                  বিস্তারিত দেখুন
                                  <ChevronDown className={`w-4 h-4 transition-transform ${detailsOpen ? "rotate-180" : ""}`} />
                                </button>
                                {detailsOpen && (
                                  <ul className="mt-3 space-y-1.5">
                                    {p.details.map((d, i) => (
                                      <li key={i} className="flex gap-2 text-sm text-gray-700">
                                        <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                                        <span>{d}</span>
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>
                    {signup.note && <p className="mt-3 text-sm text-gray-500">{signup.note}</p>}
                  </div>
                )}

                {/* STEP 2: your info */}
                {step === 2 && (
                  <div className="mt-7 space-y-4">
                    <h2 className="text-lg font-bold text-gray-900">আপনার তথ্য</h2>
                    {isLoggedIn ? (
                      <div className="p-4 rounded-2xl bg-white border border-gray-200 text-sm text-gray-700">
                        আপনি <span className="font-bold">{currentUser?.fullName}</span> ({currentUser?.email}) হিসেবে লগিন আছেন।
                        এই অ্যাকাউন্টেই প্যাকেজটি যুক্ত হবে।
                      </div>
                    ) : (
                      <>
                        <div>
                          <label htmlFor="su-name" className="block text-sm font-semibold text-gray-700 mb-1">
                            পূর্ণ নাম
                          </label>
                          <input id="su-name" className={inputCls} value={fullName} onChange={(e) => setFullName(e.target.value)} autoComplete="name" placeholder="আপনার নাম" />
                        </div>
                        <div>
                          <label htmlFor="su-phone" className="block text-sm font-semibold text-gray-700 mb-1">
                            মোবাইল নম্বর
                          </label>
                          <input id="su-phone" type="tel" inputMode="tel" className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" placeholder="০১৭XXXXXXXX" />
                        </div>
                        <div>
                          <label htmlFor="su-email" className="block text-sm font-semibold text-gray-700 mb-1">
                            ইমেইল
                          </label>
                          <input id="su-email" type="email" className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="আপনার ইমেইল" />
                        </div>
                        <div>
                          <label htmlFor="su-pass" className="block text-sm font-semibold text-gray-700 mb-1">
                            পাসওয়ার্ড
                          </label>
                          <div className="relative">
                            <input
                              id="su-pass"
                              type={showPassword ? "text" : "password"}
                              className={`${inputCls} pr-11`}
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                              autoComplete="new-password"
                              placeholder="কমপক্ষে ৮ অক্ষর"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword((v) => !v)}
                              aria-label={showPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"}
                              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-gray-500"
                            >
                              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                )}

                {/* STEP 3: shop info */}
                {step === 3 && (
                  <form id="signup-final" onSubmit={submit} className="mt-7 space-y-4">
                    <h2 className="text-lg font-bold text-gray-900">শপের তথ্য</h2>
                    <div>
                      <label htmlFor="su-shop" className="block text-sm font-semibold text-gray-700 mb-1">
                        শপের নাম
                      </label>
                      <input
                        id="su-shop"
                        className={inputCls}
                        value={shopName}
                        onChange={(e) => {
                          setShopName(e.target.value);
                          if (!slugTouched) setShopSlug(slugify(e.target.value));
                        }}
                        placeholder="যেমন: রহিম ফ্যাশন হাউস"
                      />
                    </div>
                    <div>
                      <label htmlFor="su-slug" className="block text-sm font-semibold text-gray-700 mb-1">
                        শপের লিংক (ইংরেজিতে)
                      </label>
                      <input
                        id="su-slug"
                        className={inputCls}
                        value={shopSlug}
                        onChange={(e) => {
                          setSlugTouched(true);
                          setShopSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 30));
                        }}
                        placeholder="যেমন: rahim-fashion"
                        aria-describedby="su-slug-help"
                        autoCapitalize="none"
                        spellCheck={false}
                      />
                      <p id="su-slug-help" className="mt-1 text-sm">
                        {slugStatus === "checking" && <span className="text-gray-500">যাচাই করা হচ্ছে...</span>}
                        {slugStatus === "ok" && <span className="text-emerald-700 font-semibold">✓ লিংকটি পাওয়া যাচ্ছে</span>}
                        {slugStatus === "taken" && <span className="text-rose-600">{slugReason}</span>}
                        {slugStatus === "idle" && (
                          <span className="text-gray-500">ইংরেজি ছোট হাতের অক্ষর, সংখ্যা ও ড্যাশ (-) ব্যবহার করুন</span>
                        )}
                      </p>
                    </div>
                    <label className="flex items-start gap-2.5 text-sm text-gray-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={agree}
                        onChange={(e) => setAgree(e.target.checked)}
                        className="mt-1 w-4 h-4 accent-[var(--brand)]"
                      />
                      <span>
                        আমি{" "}
                        {general.rulesUrl ? (
                          <a href={general.rulesUrl} target="_blank" rel="noopener noreferrer" className="text-brand underline">
                            সব নিয়ম
                          </a>
                        ) : (
                          "সব নিয়ম"
                        )}{" "}
                        পড়েছি এবং মেনে নিচ্ছি
                      </span>
                    </label>
                  </form>
                )}

                {/* Summary + navigation (stays visible at the bottom while scrolling) */}
                <div className="sticky bottom-0 z-10 -mx-4 sm:-mx-8 px-4 sm:px-8 pt-4 pb-4 sm:pb-6 mt-2 bg-gradient-to-t from-[#fafaf8] via-[#fafaf8] to-[#fafaf8]/0">
                <div className="p-4 rounded-2xl bg-white border border-gray-200 shadow-md">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-gray-700">{selected.name} প্যাকেজ</span>
                    <span className="font-bold text-gray-900">{formatTaka(selected.price)}</span>
                  </div>
                  <div className="mt-3 flex gap-2">
                    {step > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          setError(null);
                          setStep((s) => (s - 1) as Step);
                        }}
                        disabled={submitting}
                        className="px-4 py-3 rounded-xl border border-gray-300 bg-white font-semibold text-gray-700 flex items-center gap-1.5 disabled:opacity-50"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span className="hidden sm:inline">পেছনে</span>
                      </button>
                    )}
                    {step < 3 ? (
                      <button
                        key="next"
                        type="button"
                        onClick={goNext}
                        className="flex-1 py-3 rounded-xl bg-brand hover:bg-brand-hover text-white font-bold flex items-center justify-center gap-2"
                      >
                        {nextLabel}
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        key="submit"
                        type="submit"
                        form="signup-final"
                        disabled={submitting}
                        className="flex-1 py-3 rounded-xl bg-brand hover:bg-brand-hover text-white font-bold flex items-center justify-center gap-2 disabled:opacity-60"
                      >
                        {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Check className="w-5 h-5" />}
                        {isLoggedIn ? "প্যাকেজ নিশ্চিত করুন" : "একাউন্ট খুলুন"}
                      </button>
                    )}
                  </div>
                </div>
                </div>

                {/* Helpline (mobile: the left panel is hidden) */}
                <p className="mt-2 pb-2 text-center text-sm text-gray-500 lg:hidden">
                  {general.helplinePhone && (
                    <>
                      হেল্পলাইন{" "}
                      <a href={tel || undefined} className="text-brand font-semibold">
                        {toBanglaDigits(general.helplinePhone)}
                      </a>
                    </>
                  )}
                  {general.rulesUrl && (
                    <>
                      {" · "}
                      <a href={general.rulesUrl} target="_blank" rel="noopener noreferrer" className="text-brand font-semibold">
                        সব নিয়ম পড়ুন
                      </a>
                    </>
                  )}
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function SuccessView({
  pkg,
  content,
  onClose,
}: {
  pkg: HpPackage;
  content: HomepageContent;
  onClose: () => void;
}) {
  const { general } = content;
  const tel = phoneHref(general.helplinePhone);
  return (
    <div className="mt-10 text-center">
      <CheckCircle2 className="w-16 h-16 text-emerald-600 mx-auto" />
      <h1 id="signup-title" className="mt-4 text-2xl sm:text-3xl font-bold text-gray-900">
        অভিনন্দন! আপনার অ্যাকাউন্ট তৈরি হয়েছে
      </h1>
      {pkg.price > 0 ? (
        <p className="mt-3 text-gray-600 leading-relaxed">
          আপনি <span className="font-bold text-gray-900">{pkg.name}</span> প্যাকেজ ({formatTaka(pkg.price)}) বেছে নিয়েছেন।
          পেমেন্ট ও প্যাকেজ চালু করার জন্য আমাদের টিম শিগগিরই আপনার সাথে যোগাযোগ করবে।
        </p>
      ) : (
        <p className="mt-3 text-gray-600 leading-relaxed">
          আপনি <span className="font-bold text-gray-900">{pkg.name}</span> প্যাকেজে ফ্রিতে শুরু করেছেন। এখনই প্রোডাক্ট দেখে বিক্রি শুরু করুন।
        </p>
      )}
      {general.helplinePhone && (
        <p className="mt-3 text-sm text-gray-500">
          যেকোনো প্রয়োজনে হেল্পলাইন:{" "}
          <a href={tel || undefined} className="text-brand font-semibold">
            {toBanglaDigits(general.helplinePhone)}
          </a>
        </p>
      )}
      <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
        {general.dashboardUrl && (
          <a
            href={general.dashboardUrl}
            className="px-6 py-3 rounded-xl bg-brand hover:bg-brand-hover text-white font-bold"
          >
            আমার ড্যাশবোর্ডে যান
          </a>
        )}
        <button
          type="button"
          onClick={onClose}
          className={`px-6 py-3 rounded-xl font-bold ${
            general.dashboardUrl ? "border border-gray-300 bg-white text-gray-800" : "bg-brand hover:bg-brand-hover text-white"
          }`}
        >
          প্রোডাক্ট দেখুন
        </button>
      </div>
    </div>
  );
}
