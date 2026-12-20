"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CreditCard,
  Globe,
  Headphones,
  LogIn,
  LucideIcon,
  Mail,
  MapPin,
  Menu,
  Package,
  Phone,
  Route,
  ShieldCheck,
  ShoppingCart,
  Store,
  Truck,
  UserPlus,
  Wallet,
  X,
} from "lucide-react";
import {
  DEFAULT_HOMEPAGE_CONTENT,
  formatTaka,
  phoneHref,
  toBanglaDigits,
  whatsappHref,
  type HomepageContent,
  type HpCategoryItem,
} from "@repo/api-client";
import { INITIAL_WHOLESALE_CATALOG } from "./initialCatalog";
import { WholesaleProduct, WholesaleCartItem, ResellerUser, WholesaleOrderConfirmation } from "./types";
import { ResellerLoginModal } from "./ResellerLoginModal";
import { WholesaleCartDrawer } from "./WholesaleCartDrawer";
import { WholesaleCheckoutModal } from "./WholesaleCheckoutModal";
import { WholesaleOrderConfirmationModal } from "./WholesaleOrderConfirmationModal";
import { MyOrdersDrawer } from "./MyOrdersDrawer";
import { BangladeshDistributionMap } from "./BangladeshDistributionMap";
import { TextSlider } from "../home/TextSlider";
import { CategoryGrid } from "../home/CategoryGrid";
import { VideoSection } from "../home/VideoSection";
import { StatsStrip } from "../home/StatsStrip";
import { ReviewsSection } from "../home/ReviewsSection";
import { FaqSection, type FaqItem } from "../home/FaqSection";
import { ChatbotWidget } from "../home/ChatbotWidget";
import { SignupPackagesModal } from "../home/SignupPackagesModal";
import { FALLBACK_IMAGE, scrollToId, useBodyScrollLock } from "../home/hooks";

/** Header category menu: Bangla label → internal catalog category key. */
const HEADER_CATEGORIES: { label: string; key: string }[] = [
  { label: "সব ক্যাটাগরি", key: "All" },
  { label: "স্মার্ট গ্যাজেট", key: "Smart Gadgets" },
  { label: "কিচেন সামগ্রী", key: "Kitchenware" },
  { label: "বিউটি ও কেয়ার", key: "Beauty & Care" },
  { label: "হার্ডওয়্যার ও টুলস", key: "Hardware & Tools" },
  { label: "হোম ও লিভিং", key: "Home & Living" },
  { label: "হেলথ ও ওয়েলনেস", key: "Health & Wellness" },
  { label: "ফিটনেস ও স্পোর্টস", key: "Fitness & Sport" },
];

const WHY_US_ICONS: LucideIcon[] = [Package, Globe, Route, Wallet];
const TRUST_BADGE_ICONS: { icon: LucideIcon; color: string }[] = [
  { icon: ShieldCheck, color: "text-blue-400" },
  { icon: CreditCard, color: "text-emerald-400" },
  { icon: Truck, color: "text-sky-400" },
  { icon: Banknote, color: "text-purple-400" },
];

const CATALOG_PAGE_SIZE = 10;

interface WinWholesaleShopProps {
  content?: HomepageContent;
  /** FAQs from the dashboard (null when they could not be loaded). */
  faqs?: FaqItem[] | null;
}

export function WinWholesaleShop({ content = DEFAULT_HOMEPAGE_CONTENT, faqs = null }: WinWholesaleShopProps) {
  const c = content;
  const g = c.general;

  // Catalog State
  const [catalog, setCatalog] = useState<WholesaleProduct[]>(INITIAL_WHOLESALE_CATALOG);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedCategoryLabel, setSelectedCategoryLabel] = useState("");
  const [catalogLimit, setCatalogLimit] = useState(CATALOG_PAGE_SIZE);

  // Cart State
  const [cart, setCart] = useState<WholesaleCartItem[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Seller session
  const [user, setUser] = useState<ResellerUser | null>(null);
  const [walletBalance, setWalletBalance] = useState<number>(0);

  // Modals & Drawers
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isSignupOpen, setIsSignupOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<WholesaleOrderConfirmation | null>(null);

  useBodyScrollLock(isMobileMenuOpen);

  const fetchProfile = useCallback(async (token: string) => {
    try {
      const res = await fetch("/api/v1/student/wholesale/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        if (data.user) setUser(data.user);
        if (data.walletBalance !== undefined) setWalletBalance(Number(data.walletBalance) || 0);
      }
    } catch (err) {
      console.error("Profile fetch error", err);
    }
  }, []);

  // Restore saved session on mount
  useEffect(() => {
    try {
      const savedUserStr = localStorage.getItem("wholesale_user");
      const token = localStorage.getItem("wholesale_token") || localStorage.getItem("student_token");
      if (savedUserStr && token) {
        setUser(JSON.parse(savedUserStr));
        fetchProfile(token);
      }
    } catch (e) {
      console.error("Error restoring session", e);
    }
  }, [fetchProfile]);

  // Live catalog from the API (falls back to the seeded list)
  useEffect(() => {
    fetch("/api/v1/wholesale/catalog")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.items && data.items.length > 0) {
          const dynamicItems: WholesaleProduct[] = data.items.map((item: any) => ({
            id: item.id,
            sku: item.sku,
            title: item.title,
            category: item.category?.name || "General",
            moq: 5,
            margin: "65%",
            price: Number(item.basePrice),
            msrp: Math.round(Number(item.basePrice) * 2.2),
            stockQuantity: item.stockQuantity || 100,
            image: item.masterImages?.[0] || INITIAL_WHOLESALE_CATALOG[0].image,
            description: item.masterDescription,
          }));
          const map = new Map<string, WholesaleProduct>();
          INITIAL_WHOLESALE_CATALOG.forEach((p) => map.set(p.sku, p));
          dynamicItems.forEach((p) => map.set(p.sku, p));
          setCatalog(Array.from(map.values()));
        }
      })
      .catch(() => {
        /* keep the seeded catalog */
      });
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage(null), 3000);
  };

  const handleLoginSuccess = (loggedInUser: ResellerUser, token: string) => {
    setUser(loggedInUser);
    fetchProfile(token);
    showToast(`স্বাগতম, ${loggedInUser.fullName}! পাইকারি দাম এখন দেখতে পাচ্ছেন।`);
  };

  const handleSignedUp = (newUser: ResellerUser, token: string) => {
    setUser(newUser);
    fetchProfile(token);
  };

  const handleLogout = () => {
    localStorage.removeItem("wholesale_token");
    localStorage.removeItem("student_token");
    localStorage.removeItem("wholesale_user");
    setUser(null);
    setCart([]);
    showToast("লগআউট করা হয়েছে।");
  };

  const openSignup = () => {
    setIsMobileMenuOpen(false);
    setIsSignupOpen(true);
  };
  const openLogin = () => {
    setIsMobileMenuOpen(false);
    setIsLoginModalOpen(true);
  };

  // Add to wholesale order list (minimum order quantity by default)
  const handleAddToCart = (product: WholesaleProduct) => {
    const qty = product.moq;
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.product.id === product.id);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + qty };
        return updated;
      }
      return [...prev, { product, quantity: qty }];
    });
    showToast(`${toBanglaDigits(qty)} পিস ${product.title} অর্ডার তালিকায় যোগ হয়েছে`);
  };

  const handleUpdateCartQuantity = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id === productId) {
            const next = item.quantity + delta;
            return next >= item.product.moq ? { ...item, quantity: next } : item;
          }
          return item;
        })
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const filteredProducts = useMemo(
    () =>
      catalog.filter(
        (p) => selectedCategory === "All" || p.category.toLowerCase().includes(selectedCategory.toLowerCase()),
      ),
    [catalog, selectedCategory],
  );
  const catalogItems = filteredProducts.length > 0 ? filteredProducts : catalog;

  const selectCategory = (key: string, label: string) => {
    setSelectedCategory(key || "All");
    setSelectedCategoryLabel(key && key !== "All" ? label : "");
    setCatalogLimit(CATALOG_PAGE_SIZE);
    setIsMobileMenuOpen(false);
    scrollToId("catalog");
  };

  const onCategoryCard = (item: HpCategoryItem) => selectCategory(item.filter, item.name);

  const tel = phoneHref(g.helplinePhone);
  const wa = whatsappHref(g.whatsappNumber);

  const navLinks: { label: string; onClick: () => void }[] = [
    { label: "জনপ্রিয় প্রোডাক্ট", onClick: () => scrollToId("categories") },
    { label: "সেলার হোন", onClick: openSignup },
    { label: "কিভাবে কাজ করে", onClick: () => scrollToId("how-it-works") },
    { label: "প্রশ্নোত্তর", onClick: () => scrollToId("faqs") },
    { label: "প্যাকেজ", onClick: openSignup },
  ];

  const renderProductCard = (p: WholesaleProduct, keyPrefix: string) => (
    <div
      key={`${keyPrefix}-${p.id}`}
      className="bg-white rounded-2xl p-2.5 sm:p-3 border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col min-w-0"
    >
      <div className="aspect-square rounded-xl bg-gray-100 overflow-hidden mb-2">
        <img
          alt={p.title}
          loading="lazy"
          className="h-full w-full object-cover"
          src={p.image}
          onError={(e) => {
            const img = e.target as HTMLImageElement;
            if (img.src !== FALLBACK_IMAGE) img.src = FALLBACK_IMAGE;
          }}
        />
      </div>
      <p className="text-sm font-semibold text-gray-800 line-clamp-2 leading-snug">{p.title}</p>
      <p className="text-xs text-gray-500 mt-1 mb-2 leading-snug">
        {user
          ? `পাইকারি দাম: ${formatTaka(p.price)} • লাভ ${toBanglaDigits(p.margin)}`
          : "পাইকারি দাম ও লাভ দেখতে অ্যাকাউন্ট খুলুন"}
      </p>
      <div className="flex flex-wrap gap-1 mb-2">
        <span className="px-2 py-0.5 rounded-full bg-emerald-700 text-white text-[11px] font-semibold">স্টকে আছে</span>
      </div>
      {user ? (
        <button
          type="button"
          onClick={() => handleAddToCart(p)}
          className="mt-auto w-full py-2 rounded-full bg-brand-cta text-sm font-bold text-center"
        >
          অর্ডারে যোগ করুন
        </button>
      ) : (
        <button
          type="button"
          onClick={openSignup}
          className="mt-auto w-full py-2 rounded-full bg-brand-cta text-sm font-bold text-center"
        >
          অ্যাকাউন্ট খুলুন
        </button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f4f6f9] text-gray-800 font-sans selection:bg-brand selection:text-white overflow-x-hidden">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed z-[70] bottom-24 left-1/2 -translate-x-1/2 sm:left-6 sm:translate-x-0 sm:bottom-6 w-[calc(100%-2rem)] sm:w-auto max-w-md flex items-center gap-2 bg-slate-900 text-white text-sm font-semibold px-4 py-3 rounded-xl shadow-2xl border border-slate-700 animate-in slide-in-from-bottom duration-200"
        >
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ================= HEADER ================= */}
      <header className="bg-brand text-white sticky top-0 z-40 shadow-md">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-2 sm:gap-4 min-w-0">
          <a href="/" aria-label={g.siteName} className="flex items-center gap-2.5 min-w-0 shrink">
            {g.logoUrl && (
              <img
                src={g.logoUrl}
                alt=""
                className="h-9 w-auto rounded-lg object-contain bg-white p-0.5 shrink-0"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = "none";
                }}
              />
            )}
            <span className="text-lg font-bold tracking-tight text-white truncate">{g.siteName}</span>
          </a>

          {/* Desktop navigation */}
          <nav className="hidden lg:flex items-center gap-0.5 ml-3 min-w-0" aria-label="প্রধান মেনু">
            <div className="relative group/cat">
              <button
                type="button"
                className="inline-flex items-center gap-1 px-2.5 py-2 text-[15px] font-medium text-blue-100 hover:text-white rounded-lg hover:bg-white/10"
                aria-haspopup="menu"
              >
                <span>ক্যাটাগরি</span>
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <div className="absolute top-full pt-1 z-50 hidden group-hover/cat:block group-focus-within/cat:block left-0">
                <ul className="min-w-[220px] max-h-[70vh] overflow-y-auto py-1.5 bg-white rounded-xl shadow-xl border border-gray-100" role="menu">
                  {HEADER_CATEGORIES.map((cat) => (
                    <li key={cat.key} role="none">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => selectCategory(cat.key, cat.label)}
                        className="w-full flex items-center justify-between gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-brand text-left"
                      >
                        <span>{cat.label}</span>
                        <ChevronRight className="h-4 w-4 shrink-0 text-gray-400" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            {navLinks.map((l) => (
              <button
                key={l.label}
                type="button"
                onClick={l.onClick}
                className="px-2.5 py-2 text-[15px] font-medium text-blue-100 hover:text-white rounded-lg hover:bg-white/10 whitespace-nowrap"
              >
                {l.label}
              </button>
            ))}
          </nav>

          {/* Right actions */}
          <div className="ml-auto flex items-center gap-1.5 sm:gap-2 shrink-0">
            {g.helplinePhone && (
              <a
                href={tel || undefined}
                className="hidden xl:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-brand-secondary text-sm font-bold"
              >
                <Phone className="w-3.5 h-3.5" />
                হেল্পলাইন: {toBanglaDigits(g.helplinePhone)}
              </a>
            )}

            {totalCartItems > 0 && (
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                aria-label={`অর্ডার তালিকা, ${toBanglaDigits(totalCartItems)} পিস`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-sm font-bold transition-colors"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>{toBanglaDigits(totalCartItems)}</span>
              </button>
            )}

            {user ? (
              <div className="hidden sm:flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsOrdersOpen(true)}
                  className="px-3 py-1.5 rounded-full text-blue-100 hover:text-white text-sm font-semibold max-w-[220px] truncate"
                >
                  {user.fullName} ({formatTaka(walletBalance)})
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-4 py-2 rounded-full bg-white text-brand hover:bg-blue-50 text-sm font-bold whitespace-nowrap"
                >
                  লগআউট
                </button>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={openLogin}
                  className="hidden sm:inline px-4 py-2 rounded-full text-blue-100 hover:text-white text-sm font-semibold"
                >
                  লগিন
                </button>
                <button
                  type="button"
                  onClick={openSignup}
                  className="px-3.5 sm:px-4 py-2 rounded-full bg-white text-brand hover:bg-blue-50 text-sm font-bold whitespace-nowrap"
                >
                  অ্যাকাউন্ট খুলুন
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden w-10 h-10 flex items-center justify-center text-white hover:bg-white/10 rounded-lg"
              aria-label="মেনু খুলুন"
              aria-expanded={isMobileMenuOpen}
            >
              <Menu className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="মেনু">
          <div className="absolute inset-0 bg-slate-950/60" onClick={() => setIsMobileMenuOpen(false)} />
          <div className="absolute inset-y-0 right-0 w-[85%] max-w-sm bg-white shadow-2xl flex flex-col animate-in slide-in-from-right duration-200">
            <div className="h-16 px-4 flex items-center justify-between border-b border-gray-100">
              <span className="font-bold text-brand text-lg truncate">{g.siteName}</span>
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label="মেনু বন্ধ করুন"
                className="w-10 h-10 rounded-lg hover:bg-gray-100 flex items-center justify-center text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-1">
              {navLinks.map((l) => (
                <button
                  key={l.label}
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    l.onClick();
                  }}
                  className="w-full text-left px-3 py-3 rounded-xl text-base font-semibold text-gray-800 hover:bg-gray-50"
                >
                  {l.label}
                </button>
              ))}
              <p className="px-3 pt-4 pb-1 text-sm font-bold text-gray-500">ক্যাটাগরি</p>
              <div className="grid grid-cols-2 gap-2 px-1">
                {HEADER_CATEGORIES.map((cat) => (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => selectCategory(cat.key, cat.label)}
                    className="px-3 py-2 rounded-lg bg-gray-50 text-sm text-gray-700 text-left"
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="p-4 border-t border-gray-100 space-y-2">
              {user ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      setIsOrdersOpen(true);
                    }}
                    className="w-full py-3 rounded-xl border border-gray-200 font-semibold text-gray-800"
                  >
                    আমার অর্ডার ({formatTaka(walletBalance)})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      handleLogout();
                    }}
                    className="w-full py-3 rounded-xl bg-brand text-white font-bold"
                  >
                    লগআউট
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={openLogin}
                    className="w-full py-3 rounded-xl border border-gray-200 font-semibold text-gray-800 flex items-center justify-center gap-2"
                  >
                    <LogIn className="w-4 h-4" /> লগিন
                  </button>
                  <button
                    type="button"
                    onClick={openSignup}
                    className="w-full py-3 rounded-xl bg-brand text-white font-bold flex items-center justify-center gap-2"
                  >
                    <UserPlus className="w-4 h-4" /> অ্যাকাউন্ট খুলুন
                  </button>
                </>
              )}
              {g.helplinePhone && (
                <a href={tel || undefined} className="block text-center text-sm text-gray-600 pt-1">
                  হেল্পলাইন: <span className="font-bold text-brand">{toBanglaDigits(g.helplinePhone)}</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= HERO ================= */}
      <section className="w-full text-white relative overflow-hidden bg-gradient-to-b from-slate-950 via-[#07142e] to-[#0b1b3a] py-10 sm:py-12 lg:py-20 px-4 sm:px-6 lg:px-8 border-b border-slate-800">
        <div className="absolute -top-32 left-1/4 w-96 h-96 rounded-full bg-brand/25 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-10 w-96 h-96 rounded-full bg-emerald-500/15 blur-3xl pointer-events-none" />

        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center relative z-10">
          <div className="lg:col-span-7 flex flex-col gap-6 min-w-0">
            {c.hero.badge && (
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand/15 border border-brand/40 text-blue-200 w-fit backdrop-blur-sm">
                <BadgeCheck className="w-4 h-4 text-blue-300" />
                <span className="text-sm font-bold">{c.hero.badge}</span>
              </div>
            )}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl text-white leading-tight font-bold">
              {c.hero.titleBefore}{" "}
              {c.hero.titleHighlight && (
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-sky-300 to-emerald-300">
                  {c.hero.titleHighlight}
                </span>
              )}{" "}
              {c.hero.titleAfter}
            </h1>
            {c.hero.description && (
              <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">{c.hero.description}</p>
            )}

            <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-2">
              {c.hero.primaryButton && (
                <button
                  type="button"
                  onClick={() => scrollToId("catalog")}
                  className="px-6 py-3.5 rounded-xl bg-brand hover:bg-brand-hover text-white font-bold shadow-md shadow-brand/25 flex items-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                  <Store className="w-4 h-4" />
                  <span>{c.hero.primaryButton}</span>
                </button>
              )}
              {c.hero.secondaryButton && (
                <button
                  type="button"
                  onClick={user ? () => setIsOrdersOpen(true) : openSignup}
                  className="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold border border-white/20 backdrop-blur-sm flex items-center gap-2 transition-all"
                >
                  <UserPlus className="w-4 h-4 text-blue-300" />
                  <span>{user ? "আমার অর্ডার দেখুন" : c.hero.secondaryButton}</span>
                </button>
              )}
            </div>

            {c.hero.trustBadges.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-white/10">
                {c.hero.trustBadges.map((b, i) => {
                  const { icon: Icon, color } = TRUST_BADGE_ICONS[i % TRUST_BADGE_ICONS.length];
                  return (
                    <div key={i} className="flex items-center gap-2 min-w-0">
                      <Icon className={`w-5 h-5 shrink-0 ${color}`} />
                      <span className="text-sm font-semibold text-slate-200 leading-snug">{b}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 relative min-w-0">
            <BangladeshDistributionMap />
          </div>
        </div>
      </section>

      {/* ================= TEXT SLIDER (below the hero) ================= */}
      <TextSlider slider={c.slider} />

      {/* ================= CATEGORIES (6 x 2) ================= */}
      <CategoryGrid categories={c.categories} onSelect={onCategoryCard} onSeeMore={() => scrollToId("catalog")} />

      {/* ================= PARTNERS STRIP ================= */}
      {c.partners.enabled && c.partners.items.length > 0 && (
        <section className="border-y border-gray-100 bg-white">
          <div className="max-w-7xl mx-auto px-4 py-5 flex flex-wrap items-center justify-center gap-x-8 gap-y-2">
            {c.partners.title && <p className="text-sm font-bold text-gray-400">{c.partners.title}</p>}
            {c.partners.items.map((partner, i) => (
              <span key={i} className="text-base font-bold text-gray-300 select-none">
                {partner}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* ================= VIDEO (short section) ================= */}
      <VideoSection section={c.videoSection} />

      {/* ================= WHY US ================= */}
      {c.whyUs.items.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-12 sm:py-16">
          {c.whyUs.title && <h2 className="text-2xl lg:text-3xl font-bold text-center text-gray-900 mb-3">{c.whyUs.title}</h2>}
          {c.whyUs.subtitle && <p className="text-center text-gray-500 mb-10">{c.whyUs.subtitle}</p>}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {c.whyUs.items.map((feat, idx) => {
              const Icon = WHY_US_ICONS[idx % WHY_US_ICONS.length];
              return (
                <div
                  key={idx}
                  className="group bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-xl hover:-translate-y-1 hover:border-blue-100 transition-all duration-300"
                >
                  <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Icon className="h-6 w-6 text-brand" />
                  </div>
                  <h3 className="font-bold text-gray-900 mb-1.5">{feat.title}</h3>
                  {feat.desc && <p className="text-sm text-gray-500 leading-relaxed">{feat.desc}</p>}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ================= HOW IT WORKS ================= */}
      {c.howItWorks.steps.length > 0 && (
        <section id="how-it-works" className="scroll-mt-20 max-w-5xl mx-auto px-4 pb-12 sm:pb-16">
          {c.howItWorks.title && (
            <h2 className="text-2xl lg:text-3xl font-bold text-center text-gray-900 mb-3">{c.howItWorks.title}</h2>
          )}
          {c.howItWorks.subtitle && <p className="text-center text-gray-500 mb-8">{c.howItWorks.subtitle}</p>}
          <div className="bg-brand rounded-3xl p-4 sm:p-6 lg:p-8 space-y-3">
            {c.howItWorks.steps.map((step, i) => (
              <div key={i} className="bg-white rounded-2xl px-4 sm:px-5 py-4 flex items-center gap-4 min-w-0">
                <span className="h-10 w-10 rounded-full bg-brand-secondary font-bold flex items-center justify-center shrink-0">
                  {toBanglaDigits(i + 1)}
                </span>
                <div className="min-w-0">
                  <p className="font-bold text-gray-900">{step.title}</p>
                  {step.desc && <p className="text-sm text-gray-500">{step.desc}</p>}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ================= NEW ARRIVALS ================= */}
      <section id="new-arrivals" className="scroll-mt-20 bg-gradient-to-b from-slate-50 to-white border-y border-gray-100 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4">
          {c.products.newTitle && (
            <h2 className="text-2xl lg:text-3xl font-bold text-center text-gray-900 mb-3">{c.products.newTitle}</h2>
          )}
          {c.products.newSubtitle && (
            <p className="text-center text-gray-500 mb-10 max-w-2xl mx-auto">{c.products.newSubtitle}</p>
          )}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            {catalog.slice(0, 10).map((p) => renderProductCard(p, "new"))}
          </div>
          <div className="flex justify-center mt-8">
            <button
              type="button"
              onClick={() => scrollToId("catalog")}
              className="px-8 py-2.5 rounded-full bg-gray-900 text-white text-sm font-bold hover:bg-black"
            >
              {c.products.seeMoreLabel}
            </button>
          </div>
        </div>
      </section>

      {/* ================= CATALOG ================= */}
      <section id="catalog" className="scroll-mt-20 bg-gradient-to-b from-slate-50 to-blue-50/60 border-b border-gray-100 py-12 sm:py-14">
        <div className="max-w-7xl mx-auto px-4">
          {c.products.catalogTitle && (
            <h2 className="text-2xl lg:text-3xl font-bold text-center text-gray-900 mb-2">{c.products.catalogTitle}</h2>
          )}
          {c.products.catalogSubtitle && <p className="text-center text-gray-500 mb-6">{c.products.catalogSubtitle}</p>}

          {selectedCategory !== "All" && (
            <div className="flex flex-wrap items-center justify-center gap-2 mb-6 text-sm">
              <span className="text-gray-600">
                ক্যাটাগরি: <span className="font-bold text-gray-900">{selectedCategoryLabel || selectedCategory}</span>
                {filteredProducts.length === 0 && " — এই ক্যাটাগরিতে এখনো প্রোডাক্ট নেই, সব প্রোডাক্ট দেখানো হচ্ছে"}
              </span>
              <button
                type="button"
                onClick={() => selectCategory("All", "")}
                className="px-3 py-1 rounded-full bg-white border border-gray-200 font-semibold text-brand"
              >
                সব প্রোডাক্ট
              </button>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            {catalogItems.slice(0, catalogLimit).map((p) => renderProductCard(p, "cat"))}
          </div>
          {(!user || catalogItems.length > catalogLimit) && (
            <div className="flex justify-center mt-8">
              <button
                type="button"
                onClick={() => (user ? setCatalogLimit((n) => n + CATALOG_PAGE_SIZE) : openSignup())}
                className="px-8 py-2.5 rounded-full bg-gray-900 text-white text-sm font-bold hover:bg-black"
              >
                {c.products.seeMoreLabel}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ================= REVIEWS ================= */}
      <ReviewsSection reviews={c.reviews} />

      {/* ================= FAQ ================= */}
      {c.faq.enabled && faqs && <FaqSection title={c.faq.title} faqs={faqs} />}

      {/* ================= CTA ================= */}
      {c.cta.title && (
        <section className="max-w-5xl mx-auto px-4 py-12">
          <div className="relative overflow-hidden rounded-3xl bg-brand-hero text-white p-8 sm:p-10 lg:p-14 text-center">
            <div className="pointer-events-none absolute -top-20 -left-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -right-16 h-64 w-64 rounded-full opacity-20 bg-brand-secondary blur-3xl" />
            <h2 className="relative text-2xl lg:text-4xl font-bold mb-3">{c.cta.title}</h2>
            {c.cta.subtitle && <p className="relative text-blue-200 mb-7 max-w-xl mx-auto">{c.cta.subtitle}</p>}
            {c.cta.button && (
              <button
                type="button"
                onClick={openSignup}
                className="relative inline-flex items-center gap-2 px-6 sm:px-8 py-3.5 rounded-full bg-brand-secondary font-bold shadow-lg transition-all hover:-translate-y-0.5"
              >
                <span>{c.cta.button}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </section>
      )}

      {/* ================= NUMBERS (above footer) ================= */}
      <StatsStrip stats={c.stats} />

      {/* ================= FOOTER ================= */}
      <footer className="w-full bg-slate-900 text-slate-400 pt-12 sm:pt-16 pb-28 sm:pb-12 text-sm border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 mb-10">
            <div className="lg:col-span-2 space-y-4">
              <p className="text-lg font-bold text-white">{g.siteName}</p>
              {g.footerAbout && <p className="text-slate-400 max-w-sm leading-relaxed">{g.footerAbout}</p>}
            </div>

            <div>
              <h4 className="font-bold text-white mb-3">দরকারি লিংক</h4>
              <ul className="space-y-2">
                <li>
                  <button type="button" onClick={() => scrollToId("how-it-works")} className="hover:text-white">
                    কিভাবে কাজ করে
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => scrollToId("faqs")} className="hover:text-white">
                    প্রশ্নোত্তর
                  </button>
                </li>
                <li>
                  <button type="button" onClick={openSignup} className="hover:text-white">
                    প্যাকেজ ও অ্যাকাউন্ট খুলুন
                  </button>
                </li>
                {g.rulesUrl && (
                  <li>
                    <a href={g.rulesUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                      সব নিয়ম পড়ুন
                    </a>
                  </li>
                )}
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-white mb-3">ক্যাটাগরি</h4>
              <ul className="space-y-2">
                {c.categories.items.slice(0, 5).map((cat, i) => (
                  <li key={i}>
                    <button type="button" onClick={() => onCategoryCard(cat)} className="hover:text-white text-left">
                      {cat.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-white mb-3">যোগাযোগ</h4>
              <ul className="space-y-2.5">
                {g.helplinePhone && (
                  <li className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-blue-300 shrink-0" />
                    <a href={tel || undefined} className="hover:text-white">
                      {toBanglaDigits(g.helplinePhone)}
                    </a>
                  </li>
                )}
                {wa && (
                  <li className="flex items-center gap-2">
                    <Headphones className="w-4 h-4 text-blue-300 shrink-0" />
                    <a href={wa} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                      হোয়াটসঅ্যাপ
                    </a>
                  </li>
                )}
                {g.supportEmail && (
                  <li className="flex items-center gap-2 min-w-0">
                    <Mail className="w-4 h-4 text-blue-300 shrink-0" />
                    <a href={`mailto:${g.supportEmail}`} className="hover:text-white break-all">
                      {g.supportEmail}
                    </a>
                  </li>
                )}
                {g.address && (
                  <li className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-blue-300 shrink-0 mt-0.5" />
                    <span>{g.address}</span>
                  </li>
                )}
              </ul>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-800 text-center sm:text-left text-slate-500">
            &copy; {toBanglaDigits(new Date().getFullYear())} {g.copyrightText}
          </div>
        </div>
      </footer>

      {/* ================= CHATBOT ================= */}
      <ChatbotWidget chatbot={c.chatbot} helplinePhone={g.helplinePhone} whatsappNumber={g.whatsappNumber} />

      {/* ================= MODALS & DRAWERS ================= */}
      <SignupPackagesModal
        isOpen={isSignupOpen}
        onClose={() => setIsSignupOpen(false)}
        onOpenLogin={() => setIsLoginModalOpen(true)}
        onSignedUp={handleSignedUp}
        content={c}
        currentUser={user}
      />

      <ResellerLoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        onOpenSignup={() => setIsSignupOpen(true)}
        siteName={g.siteName}
      />

      <WholesaleCartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onProceedCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />

      <WholesaleCheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        items={cart}
        user={user}
        walletBalance={walletBalance}
        onOpenLogin={() => {
          setIsCheckoutOpen(false);
          setIsLoginModalOpen(true);
        }}
        onOrderSuccess={(order) => {
          setConfirmedOrder(order);
          setCart([]);
          const token = localStorage.getItem("wholesale_token") || localStorage.getItem("student_token");
          if (token) fetchProfile(token);
        }}
      />

      <WholesaleOrderConfirmationModal
        order={confirmedOrder}
        onClose={() => setConfirmedOrder(null)}
        onViewOrders={() => {
          setConfirmedOrder(null);
          setIsOrdersOpen(true);
        }}
      />

      <MyOrdersDrawer
        isOpen={isOrdersOpen}
        onClose={() => setIsOrdersOpen(false)}
        user={user}
        onOpenLogin={() => {
          setIsOrdersOpen(false);
          setIsLoginModalOpen(true);
        }}
      />
    </div>
  );
}
