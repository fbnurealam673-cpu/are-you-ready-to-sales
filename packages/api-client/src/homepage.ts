/**
 * Admin-editable homepage content.
 *
 * The whole public homepage (texts, categories, videos, stats, reviews,
 * chatbot answers and the sign-up packages popup) is stored as ONE JSON
 * document. This module is shared by the API, the storefront and the admin
 * dashboard so all three agree on the shape, the Bangla defaults and the
 * sanitising rules.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface HpTextBlock {
  title: string;
  desc: string;
}

export interface HpStat {
  value: string;
  label: string;
}

export interface HpCategoryItem {
  name: string;
  image: string;
  /** Catalog category keyword the card filters by ("" = all products). */
  filter: string;
}

export interface HpVideoItem {
  title: string;
  youtubeUrl: string;
}

export interface HpReviewItem {
  name: string;
  role: string;
  image: string;
  rating: number;
  comment: string;
}

export interface HpChatItem {
  question: string;
  answer: string;
  /** Extra words that should also trigger this answer. */
  keywords: string[];
}

export interface HpPackage {
  key: string;
  name: string;
  /** Price in taka for the whole period (0 = free). */
  price: number;
  /** Length in months (0 = free forever). Used for the per-month text. */
  months: number;
  /** Optional custom text next to the price (overrides the automatic one). */
  priceNote: string;
  /** Short one-line summary shown on the card. */
  summary: string;
  /** Optional red "savings" line (empty = calculated automatically). */
  savingText: string;
  badge: string;
  details: string[];
}

export interface HomepageContent {
  general: {
    siteName: string;
    logoUrl: string;
    helplinePhone: string;
    whatsappNumber: string;
    supportEmail: string;
    address: string;
    rulesUrl: string;
    footerAbout: string;
    copyrightText: string;
    /** Where new sellers are sent after sign-up (student dashboard URL). */
    dashboardUrl: string;
  };
  slider: { enabled: boolean; intervalSeconds: number; items: string[] };
  hero: {
    badge: string;
    titleBefore: string;
    titleHighlight: string;
    titleAfter: string;
    description: string;
    primaryButton: string;
    secondaryButton: string;
    trustBadges: string[];
  };
  categories: { title: string; subtitle: string; seeMoreLabel: string; items: HpCategoryItem[] };
  partners: { enabled: boolean; title: string; items: string[] };
  whyUs: { title: string; subtitle: string; items: HpTextBlock[] };
  videoSection: {
    enabled: boolean;
    label: string;
    title: string;
    caption: string;
    features: HpTextBlock[];
    videos: HpVideoItem[];
  };
  howItWorks: { title: string; subtitle: string; steps: HpTextBlock[] };
  products: {
    newTitle: string;
    newSubtitle: string;
    catalogTitle: string;
    catalogSubtitle: string;
    seeMoreLabel: string;
  };
  reviews: { enabled: boolean; title: string; subtitle: string; items: HpReviewItem[] };
  faq: { enabled: boolean; title: string };
  cta: { title: string; subtitle: string; button: string };
  stats: { enabled: boolean; items: HpStat[] };
  signup: {
    badge: string;
    headline: string;
    description: string;
    chips: string[];
    stats: HpStat[];
    title: string;
    packagesTitle: string;
    note: string;
    defaultPackageKey: string;
    packages: HpPackage[];
  };
  chatbot: {
    enabled: boolean;
    botName: string;
    welcome: string;
    placeholder: string;
    fallback: string;
    items: HpChatItem[];
  };
}

// ---------------------------------------------------------------------------
// Bangla defaults
// ---------------------------------------------------------------------------

const IMG = {
  toolSet: "https://freedesh.com/uploads/products/1789747881087-bc76994f71d7.jpg",
  camera: "https://freedesh.com/uploads/products/1789747720643-5a1e4797d44f.jpg",
  compressor: "https://freedesh.com/uploads/products/1793444307848-7d799218e0d2.jpg",
  knee: "https://static-01.daraz.com.bd/p/77c3d7580f3bec7fbc02eacb354878c6.jpg",
  juicer:
    "https://imrs.cartup.com/api/v1/image-resize?imageUrl=https://sl-dev-s3.s3.amazonaws.com/product/ba1d1f6cac5b24c6351a7584f2956ed2-1753173957063.webp&width=1600",
  flashlight: "https://static-01.daraz.com.bd/p/ea4c3db05fa972405b2173a05f44846b.jpg",
  massager: "https://freedesh.com/uploads/products/1794169882212-7cbc5605f431.jpg",
  pedicure: "https://img.drz.lazcdn.com/g/kf/Sd5d3af9538cb475b9a4cf25a40919425V.jpg_720x720q80.jpg_.webp",
  quran: "https://static-01.daraz.com.bd/p/4e6bc21a3cfb3ab232b06f25d9c0aeac.jpg",
  kinoki: "https://sc04.alicdn.com/kf/H185b9d5662b1419fbbce656de71bf8aa7.jpg",
  lamp: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80",
  kitchen: "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=600&q=80",
};

export const DEFAULT_HOMEPAGE_CONTENT: HomepageContent = {
  general: {
    siteName: "উইন হোলসেল",
    logoUrl: "/brand/win-logo.png",
    helplinePhone: "01800946482",
    whatsappNumber: "01800946482",
    supportEmail: "enterprise@winwholesale.com",
    address: "ফুলফিলমেন্ট হাব: ঢাকা সেন্ট্রাল ও চট্টগ্রাম",
    rulesUrl: "",
    footerAbout:
      "দেশের নির্ভরযোগ্য ড্রপশিপিং ও পাইকারি প্ল্যাটফর্ম। স্টক ছাড়াই প্রোডাক্ট বিক্রি করুন — প্যাকিং আর ডেলিভারি আমাদের, লাভ আপনার।",
    copyrightText: "উইন হোলসেল। সর্বস্বত্ব সংরক্ষিত।",
    dashboardUrl: "",
  },
  slider: {
    enabled: true,
    intervalSeconds: 4,
    items: [
      "ফ্রিতে প্রোডাক্ট নিয়ে বিজনেস করতে পারবেন আপনি",
      "কোনো পুঁজি বা স্টক ছাড়াই আজই অনলাইন ব্যবসা শুরু করুন",
      "প্যাকিং ও ডেলিভারি আমাদের, লাভ পুরোটাই আপনার",
      "সারা দেশে ৬৪ জেলায় হোম ডেলিভারি",
    ],
  },
  hero: {
    badge: "সরাসরি ফ্যাক্টরি থেকে সোর্সিং",
    titleBefore: "দেশের সেরা",
    titleHighlight: "ড্রপশিপিং ও পাইকারি",
    titleAfter: "রিসেলার প্ল্যাটফর্ম",
    description:
      "আসল ফ্যাক্টরি মূল্যে সংগ্রহ করুন যাচাইকৃত ও দ্রুত বিক্রয়যোগ্য সব পণ্য। আপনার নিজস্ব ব্র্যান্ডের নামে সরাসরি কাস্টমারের কাছে পৌঁছে যাবে, অথবা শোরুমের জন্য নিন বাল্ক পাইকারি ডেলিভারি।",
    primaryButton: "পাইকারি ক্যাটালগ দেখুন",
    secondaryButton: "রিসেলার অ্যাকাউন্ট খুলুন",
    trustBadges: ["যাচাইকৃত পণ্য", "বাকিতে পণ্য সুবিধা", "৯৯.৪% ডিসপ্যাচ নিশ্চয়তা", "জিরো পুঁজিতে শুরু"],
  },
  categories: {
    title: "জনপ্রিয় ক্যাটাগরি",
    subtitle: "যে ক্যাটাগরির প্রোডাক্ট বিক্রি করতে চান, বেছে নিন",
    seeMoreLabel: "আরও দেখুন",
    items: [
      { name: "টুল সেট", image: IMG.toolSet, filter: "Hardware & Tools" },
      { name: "ইনডোর সিকিউরিটি ক্যামেরা", image: IMG.camera, filter: "Smart Gadgets" },
      { name: "গ্যাস কমপ্রেসার", image: IMG.compressor, filter: "Hardware & Tools" },
      { name: "নি ব্রেস ও সাপোর্ট", image: IMG.knee, filter: "Health & Wellness" },
      { name: "জুসার", image: IMG.juicer, filter: "Kitchenware" },
      { name: "রিচার্জেবল এলইডি টর্চ", image: IMG.flashlight, filter: "Hardware & Tools" },
      { name: "ম্যাসাজার", image: IMG.massager, filter: "Health & Wellness" },
      { name: "পেডিকিউর", image: IMG.pedicure, filter: "Beauty & Care" },
      { name: "ডিজিটাল কুরআন", image: IMG.quran, filter: "" },
      { name: "কিনোকি ডিটক্স ফুট প্যাচ", image: IMG.kinoki, filter: "Health & Wellness" },
      { name: "স্মার্ট গ্যাজেট", image: IMG.lamp, filter: "Smart Gadgets" },
      { name: "কিচেন সামগ্রী", image: IMG.kitchen, filter: "Kitchenware" },
    ],
  },
  partners: {
    enabled: true,
    title: "পেমেন্ট ও ডেলিভারি পার্টনার",
    items: ["বিকাশ", "নগদ", "রকেট", "এসএসএলকমার্জ", "পাঠাও", "স্টেডফাস্ট", "রেডএক্স"],
  },
  whyUs: {
    title: "কেন সেলাররা আমাদের বেছে নেন",
    subtitle: "ইনভেন্টরি ছাড়া ই-কমার্স ব্যবসা চালাতে যা যা দরকার, সবই এখানে।",
    items: [
      { title: "জিরো ইনভেন্টরি", desc: "আগে স্টক না কিনেই হাজারো প্রোডাক্ট বিক্রি করুন।" },
      { title: "নিজস্ব ডোমেইন", desc: "সাথে সাথে ফ্রি সাবডোমেইন, প্রিমিয়াম প্যাকেজে SSL সহ নিজের ডোমেইন।" },
      { title: "অটো অর্ডার রাউটিং", desc: "অর্ডার স্বয়ংক্রিয়ভাবে সাপ্লায়ারের কাছে চলে যায় ফুলফিলমেন্টের জন্য।" },
      { title: "দ্রুত পেআউট", desc: "যেকোনো সময় বিকাশ, নগদ বা ব্যাংকে টাকা তুলুন।" },
    ],
  },
  videoSection: {
    enabled: true,
    label: "আমরা কী করি",
    title: "ড্রপশিপিং সহজ করে দেই যেভাবে",
    caption: "১ মিনিটের ভিডিওতে জানুন কীভাবে কাজ করে",
    features: [
      { title: "কোনো স্টক লাগে না", desc: "পণ্য মজুদ ছাড়াই শুরু করুন, অর্ডার অনুযায়ী আমরা পাঠাব।" },
      { title: "কোনো মূলধন লাগে না", desc: "কাস্টমারের কাছ থেকে অগ্রিম নিয়ে অর্ডার করুন। শুরু জিরো ইনভেস্টমেন্টে।" },
      { title: "ছবি-ভিডিও ফ্রি", desc: "হাই রেজোলিউশনের ছবি, ভিডিও আর মার্কেটিং কনটেন্ট বিনা খরচে।" },
      { title: "পুরো ডেলিভারি আমাদের", desc: "অর্ডার প্রসেস, প্যাকিং থেকে ডেলিভারি পর্যন্ত সব আমরা করি।" },
    ],
    videos: [],
  },
  howItWorks: {
    title: "কিভাবে আমাদের মাধ্যমে বিজনেস করবেন",
    subtitle: "কোনো ঝামেলা ছাড়াই মাত্র কয়েক ধাপে অনলাইনে নিজের বিজনেস শুরু করুন",
    steps: [
      { title: "অ্যাকাউন্ট তৈরি করুন", desc: "ফ্রিতে অ্যাকাউন্ট খুলুন, নিজস্ব ডোমেইনে স্টোর চালু করুন।" },
      { title: "ফ্রিতে ই-কমার্স শিখুন", desc: "বিনা খরচে হাতে-কলমে ই-কমার্স শিখুন, ব্যবসা শুরু করুন।" },
      { title: "বিনা পুঁজিতে পণ্য বিক্রি শুরু করুন", desc: "বাকিতে হাজারো পণ্য দেয়া হবে, অনলাইনে বিক্রি শুরু করুন।" },
      { title: "প্রতি অর্ডারে ঝামেলাহীন লাভ করুন", desc: "প্যাকেজিং ও ডেলিভারির দায়িত্ব আমাদের, লাভ থাকবে আপনার।" },
    ],
  },
  products: {
    newTitle: "নতুন পণ্য",
    newSubtitle: "সর্বশেষ যোগ হওয়া প্রোডাক্টগুলো দেখুন — পাইকারি দাম ও লাভ দেখতে অ্যাকাউন্ট খুলুন।",
    catalogTitle: "আমাদের প্রোডাক্ট সমূহ",
    catalogSubtitle: "৪৬৯+ প্রোডাক্ট, যেগুলো আপনি খুব সহজেই অনলাইনে বিক্রি করতে পারবেন।",
    seeMoreLabel: "আরও দেখুন",
  },
  reviews: {
    enabled: true,
    title: "আমাদের উদ্যোক্তারা কী বলছেন",
    subtitle: "আমাদের সেলারদের অভিজ্ঞতা জানুন",
    // Add real customer reviews (photo + comment) from the dashboard.
    items: [],
  },
  faq: { enabled: true, title: "সাধারণ প্রশ্ন" },
  cta: {
    title: "আপনার ব্যবসা শুরু করতে প্রস্তুত?",
    subtitle: "১,২৬৯+ সেলার ইনভেন্টরি ছাড়াই আয় করছেন — আজই যুক্ত হোন।",
    button: "ফ্রিতে আপনার স্টোর তৈরি করুন",
  },
  stats: {
    // Numbers strip above the footer — off by default; turn on from the dashboard.
    enabled: false,
    items: [
      { value: "১,২৬৯+", label: "সক্রিয় সেলার" },
      { value: "৪৬৯+", label: "রেডি প্রোডাক্ট" },
      { value: "৬৪ জেলা", label: "হোম ডেলিভারি" },
      { value: "৯৯.৪%", label: "ডিসপ্যাচ নিশ্চয়তা" },
      { value: "৳০", label: "শুরু করতে বিনিয়োগ" },
      { value: "২৪/৭", label: "সাপোর্ট" },
    ],
  },
  signup: {
    badge: "উইন হোলসেল",
    headline: "স্টক বা কোনো পুঁজি ছাড়াই নিজের অনলাইন শপ শুরু করুন",
    description: "রেডি স্টকের প্রোডাক্ট নিজের ব্র্যান্ডে বিক্রি করুন। স্টক, প্যাকিং আর ডেলিভারি আমরা করি।",
    chips: ["বিনিয়োগ লাগে না", "রেডি স্টক", "সারা দেশে ডেলিভারি", "নিজের ব্র্যান্ডে শপ", "লাভ সরাসরি ওয়ালেটে"],
    stats: [
      { value: "হাজারো", label: "রেডি প্রোডাক্ট" },
      { value: "১,২৬৯+", label: "সক্রিয় সেলার" },
      { value: "৬৪", label: "জেলায় ডেলিভারি" },
    ],
    title: "একাউন্ট খুলুন",
    packagesTitle: "প্যাকেজ বেছে নিন",
    note: "পেইড প্যাকেজে হোলসেল দাম। ৩০ দিনে ৫০টা ডেলিভারি হলে ম্যানুফ্যাকচারার দাম।",
    defaultPackageKey: "starter",
    packages: [
      {
        key: "starter",
        name: "স্টার্টার",
        price: 0,
        months: 0,
        priceNote: "",
        summary: "অ্যাডমিন দামে প্রোডাক্ট · সাবডোমেইন বা নিজের ডোমেইনে শপ",
        savingText: "",
        badge: "",
        details: ["অ্যাডমিন দামে সব প্রোডাক্ট", "ফ্রি সাবডোমেইনে নিজের শপ", "অর্ডার, প্যাকিং ও ডেলিভারি আমাদের", "লাভ সরাসরি ওয়ালেটে"],
      },
      {
        key: "premium-1m",
        name: "প্রিমিয়াম ১ মাস",
        price: 490,
        months: 1,
        priceNote: "",
        summary: "হোলসেল দাম · নিজের ডোমেইন · সব ফিচার",
        savingText: "",
        badge: "",
        details: ["সব প্রোডাক্ট হোলসেল দামে", "নিজের ডোমেইনে শপ", "সব প্রিমিয়াম ফিচার", "অগ্রাধিকার সাপোর্ট"],
      },
      {
        key: "premium-6m",
        name: "প্রিমিয়াম ৬ মাস",
        price: 1690,
        months: 6,
        priceNote: "",
        summary: "হোলসেল দাম · নিজের ডোমেইন · সব ফিচার",
        savingText: "",
        badge: "",
        details: ["সব প্রোডাক্ট হোলসেল দামে", "নিজের ডোমেইনে শপ", "সব প্রিমিয়াম ফিচার", "অগ্রাধিকার সাপোর্ট"],
      },
      {
        key: "premium-12m",
        name: "প্রিমিয়াম ১ বছর",
        price: 1990,
        months: 12,
        priceNote: "",
        summary: "হোলসেল দাম · নিজের ডোমেইন · সব ফিচার",
        savingText: "",
        badge: "সবচেয়ে লাভজনক",
        details: ["সব প্রোডাক্ট হোলসেল দামে", "নিজের ডোমেইনে শপ", "সব প্রিমিয়াম ফিচার", "অগ্রাধিকার সাপোর্ট"],
      },
    ],
  },
  chatbot: {
    enabled: true,
    botName: "সহকারী",
    welcome: "আসসালামু আলাইকুম! আমি আপনাকে কীভাবে সাহায্য করতে পারি? নিচের প্রশ্নগুলো থেকে বেছে নিন অথবা লিখে জিজ্ঞেস করুন।",
    placeholder: "আপনার প্রশ্ন লিখুন...",
    fallback: "দুঃখিত, এই প্রশ্নের উত্তর এখনো আমার কাছে নেই। বিস্তারিত জানতে আমাদের হেল্পলাইনে কল করুন।",
    items: [
      {
        question: "শুরু করতে কি টাকা লাগবে?",
        answer: "না, স্টার্টার প্যাকেজে একদম ফ্রিতে শুরু করতে পারবেন। কোনো স্টক কিনতে হবে না।",
        keywords: ["টাকা", "খরচ", "ফ্রি", "বিনিয়োগ", "পুঁজি", "দাম"],
      },
      {
        question: "কিভাবে অ্যাকাউন্ট খুলব?",
        answer: "উপরে \"রিসেলার অ্যাকাউন্ট খুলুন\" বাটনে চাপ দিন, প্যাকেজ বেছে নিন, আপনার তথ্য ও শপের নাম দিন — ব্যাস, অ্যাকাউন্ট তৈরি।",
        keywords: ["অ্যাকাউন্ট", "একাউন্ট", "রেজিস্টার", "রেজিস্ট্রেশন", "খুলব", "শুরু"],
      },
      {
        question: "লাভের টাকা কিভাবে তুলব?",
        answer: "অর্ডার ডেলিভারি হলে লাভ আপনার ওয়ালেটে জমা হয়। সেখান থেকে বিকাশ, নগদ বা ব্যাংকে তুলতে পারবেন।",
        keywords: ["লাভ", "উত্তোলন", "বিকাশ", "নগদ", "পেমেন্ট", "ওয়ালেট"],
      },
      {
        question: "ডেলিভারি কত দিনে হয়?",
        answer: "ঢাকার ভেতরে সাধারণত ১-২ দিন এবং ঢাকার বাইরে ২-৩ দিনের মধ্যে ডেলিভারি হয়।",
        keywords: ["ডেলিভারি", "সময়", "কত দিন", "চার্জ", "কুরিয়ার"],
      },
      {
        question: "প্যাকেজের দাম কত?",
        answer: "স্টার্টার প্যাকেজ সবসময় ফ্রি। প্রিমিয়াম প্যাকেজ ১ মাস ৳৪৯০, ৬ মাস ৳১,৬৯০ এবং ১ বছর ৳১,৯৯০।",
        keywords: ["প্যাকেজ", "প্রিমিয়াম", "প্ল্যান", "মাস", "বছর"],
      },
    ],
  },
};

// ---------------------------------------------------------------------------
// Helpers shared by every app
// ---------------------------------------------------------------------------

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

/** Converts western digits in a string/number to Bangla digits. */
export function toBanglaDigits(value: string | number): string {
  return String(value).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);
}

/** Converts Bangla digits to western digits (for phone numbers / inputs). */
export function fromBanglaDigits(value: string): string {
  return value.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
}

/** "৳১,৬৯০" style taka formatting. */
export function formatTaka(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `৳${toBanglaDigits(safe.toLocaleString("en-US"))}`;
}

/** Allows only http(s), site-relative, anchor, tel: and mailto: links. */
export function safeUrl(value: unknown, allowEmpty = true): string {
  if (typeof value !== "string") return "";
  const url = value.trim();
  if (!url) return allowEmpty ? "" : "#";
  if (/^https?:\/\//i.test(url)) return url;
  if (url.startsWith("/") && !url.startsWith("//")) return url;
  if (url.startsWith("#")) return url;
  if (/^(tel|mailto):/i.test(url)) return url;
  return "";
}

/** Only http(s) or site-relative image URLs. */
export function safeImageUrl(value: unknown): string {
  if (typeof value !== "string") return "";
  const url = value.trim();
  if (/^https?:\/\//i.test(url)) return url;
  if (url.startsWith("/") && !url.startsWith("//")) return url;
  return "";
}

/** Extracts the 11-char YouTube video id from any common YouTube link. */
export function youtubeVideoId(url: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const patterns = [
    /youtu\.be\/([A-Za-z0-9_-]{11})/,
    /youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/)([A-Za-z0-9_-]{11})/,
  ];
  for (const re of patterns) {
    const m = trimmed.match(re);
    if (m) return m[1];
  }
  return null;
}

/** Phone number digits only (keeps a leading +). */
export function phoneHref(phone: string): string {
  const western = fromBanglaDigits(phone || "");
  const cleaned = western.replace(/[^\d+]/g, "");
  return cleaned ? `tel:${cleaned}` : "";
}

export function whatsappHref(phone: string): string {
  let digits = fromBanglaDigits(phone || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("0")) digits = `88${digits}`;
  return `https://wa.me/${digits}`;
}

/** Per-month / free text for a package card. */
export function packagePriceNote(pkg: HpPackage): string {
  if (pkg.priceNote) return pkg.priceNote;
  if (pkg.price <= 0) return "সবসময় ফ্রি";
  if (pkg.months <= 1) return "প্রতি মাস";
  return `মাসে ${formatTaka(pkg.price / pkg.months)}`;
}

/** Savings compared with buying the 1-month package every month. */
export function packageSavingText(pkg: HpPackage, all: HpPackage[]): string {
  if (pkg.savingText) return pkg.savingText;
  if (pkg.months <= 1 || pkg.price <= 0) return "";
  const monthly = all.find((p) => p.months === 1 && p.price > 0);
  if (!monthly) return "";
  const saving = monthly.price * pkg.months - pkg.price;
  if (saving <= 0) return "";
  return `১ মাসের প্রিমিয়ামের চেয়ে ${formatTaka(saving)} সাশ্রয়`;
}

// ---------------------------------------------------------------------------
// Normalisation: merge whatever is stored with the defaults, type-check every
// field and strip unsafe URLs. Arrays saved by the admin (even empty ones)
// replace the default arrays.
// ---------------------------------------------------------------------------

type Obj = Record<string, unknown>;

const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown, def: string, max = 2000): string =>
  typeof v === "string" ? v.slice(0, max) : def;
const bool = (v: unknown, def: boolean): boolean => (typeof v === "boolean" ? v : def);
const num = (v: unknown, def: number, min = 0, max = 10_000_000): number => {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
  if (!Number.isFinite(n)) return def;
  return Math.min(max, Math.max(min, n));
};
const strList = (v: unknown, def: string[], maxItems = 50): string[] =>
  Array.isArray(v)
    ? v.filter((x): x is string => typeof x === "string").map((x) => x.slice(0, 500)).slice(0, maxItems)
    : def;
function list<T>(v: unknown, def: T[], map: (item: Obj) => T, maxItems = 100): T[] {
  if (!Array.isArray(v)) return def;
  return v.filter(isObj).slice(0, maxItems).map(map);
}
const section = (raw: Obj, key: string): Obj => (isObj(raw[key]) ? (raw[key] as Obj) : {});

const textBlock = (i: Obj): HpTextBlock => ({ title: str(i.title, ""), desc: str(i.desc, "") });
const stat = (i: Obj): HpStat => ({ value: str(i.value, "", 50), label: str(i.label, "", 200) });

export function normalizeHomepageContent(input: unknown): HomepageContent {
  const raw: Obj = isObj(input) ? input : {};
  const d = DEFAULT_HOMEPAGE_CONTENT;

  const g = section(raw, "general");
  const sl = section(raw, "slider");
  const h = section(raw, "hero");
  const c = section(raw, "categories");
  const pa = section(raw, "partners");
  const w = section(raw, "whyUs");
  const v = section(raw, "videoSection");
  const hw = section(raw, "howItWorks");
  const pr = section(raw, "products");
  const r = section(raw, "reviews");
  const f = section(raw, "faq");
  const ct = section(raw, "cta");
  const st = section(raw, "stats");
  const su = section(raw, "signup");
  const cb = section(raw, "chatbot");

  const packages = list<HpPackage>(su.packages, d.signup.packages, (p) => ({
    key: str(p.key, "", 60).trim(),
    name: str(p.name, "", 120),
    price: num(p.price, 0),
    months: Math.round(num(p.months, 0, 0, 120)),
    priceNote: str(p.priceNote, "", 120),
    summary: str(p.summary, "", 300),
    savingText: str(p.savingText, "", 200),
    badge: str(p.badge, "", 60),
    details: strList(p.details, []),
  }), 12)
    .filter((p) => p.name)
    .map((p, idx) => ({ ...p, key: p.key || `package-${idx + 1}` }));

  return {
    general: {
      siteName: str(g.siteName, d.general.siteName, 120),
      logoUrl: g.logoUrl === undefined ? d.general.logoUrl : safeImageUrl(g.logoUrl),
      helplinePhone: str(g.helplinePhone, d.general.helplinePhone, 40),
      whatsappNumber: str(g.whatsappNumber, d.general.whatsappNumber, 40),
      supportEmail: str(g.supportEmail, d.general.supportEmail, 200),
      address: str(g.address, d.general.address, 500),
      rulesUrl: g.rulesUrl === undefined ? d.general.rulesUrl : safeUrl(g.rulesUrl),
      footerAbout: str(g.footerAbout, d.general.footerAbout),
      copyrightText: str(g.copyrightText, d.general.copyrightText, 300),
      dashboardUrl: g.dashboardUrl === undefined ? d.general.dashboardUrl : safeUrl(g.dashboardUrl),
    },
    slider: {
      enabled: bool(sl.enabled, d.slider.enabled),
      intervalSeconds: Math.round(num(sl.intervalSeconds, d.slider.intervalSeconds, 2, 30)),
      items: strList(sl.items, d.slider.items, 20).filter((t) => t.trim()),
    },
    hero: {
      badge: str(h.badge, d.hero.badge),
      titleBefore: str(h.titleBefore, d.hero.titleBefore),
      titleHighlight: str(h.titleHighlight, d.hero.titleHighlight),
      titleAfter: str(h.titleAfter, d.hero.titleAfter),
      description: str(h.description, d.hero.description),
      primaryButton: str(h.primaryButton, d.hero.primaryButton, 80),
      secondaryButton: str(h.secondaryButton, d.hero.secondaryButton, 80),
      trustBadges: strList(h.trustBadges, d.hero.trustBadges, 8),
    },
    categories: {
      title: str(c.title, d.categories.title),
      subtitle: str(c.subtitle, d.categories.subtitle),
      seeMoreLabel: str(c.seeMoreLabel, d.categories.seeMoreLabel, 60),
      items: list<HpCategoryItem>(c.items, d.categories.items, (i) => ({
        name: str(i.name, "", 120),
        image: safeImageUrl(i.image),
        filter: str(i.filter, "", 120),
      }), 60).filter((i) => i.name),
    },
    partners: {
      enabled: bool(pa.enabled, d.partners.enabled),
      title: str(pa.title, d.partners.title),
      items: strList(pa.items, d.partners.items, 20).filter((t) => t.trim()),
    },
    whyUs: {
      title: str(w.title, d.whyUs.title),
      subtitle: str(w.subtitle, d.whyUs.subtitle),
      items: list(w.items, d.whyUs.items, textBlock, 8).filter((i) => i.title),
    },
    videoSection: {
      enabled: bool(v.enabled, d.videoSection.enabled),
      label: str(v.label, d.videoSection.label),
      title: str(v.title, d.videoSection.title),
      caption: str(v.caption, d.videoSection.caption),
      features: list(v.features, d.videoSection.features, textBlock, 6).filter((i) => i.title),
      videos: list<HpVideoItem>(v.videos, d.videoSection.videos, (i) => ({
        title: str(i.title, "", 200),
        youtubeUrl: str(i.youtubeUrl, "", 300).trim(),
      }), 20).filter((i) => youtubeVideoId(i.youtubeUrl)),
    },
    howItWorks: {
      title: str(hw.title, d.howItWorks.title),
      subtitle: str(hw.subtitle, d.howItWorks.subtitle),
      steps: list(hw.steps, d.howItWorks.steps, textBlock, 10).filter((i) => i.title),
    },
    products: {
      newTitle: str(pr.newTitle, d.products.newTitle),
      newSubtitle: str(pr.newSubtitle, d.products.newSubtitle),
      catalogTitle: str(pr.catalogTitle, d.products.catalogTitle),
      catalogSubtitle: str(pr.catalogSubtitle, d.products.catalogSubtitle),
      seeMoreLabel: str(pr.seeMoreLabel, d.products.seeMoreLabel, 60),
    },
    reviews: {
      enabled: bool(r.enabled, d.reviews.enabled),
      title: str(r.title, d.reviews.title),
      subtitle: str(r.subtitle, d.reviews.subtitle),
      items: list<HpReviewItem>(r.items, d.reviews.items, (i) => ({
        name: str(i.name, "", 120),
        role: str(i.role, "", 120),
        image: safeImageUrl(i.image),
        rating: Math.round(num(i.rating, 5, 1, 5)),
        comment: str(i.comment, "", 1500),
      }), 50).filter((i) => i.name && i.comment),
    },
    faq: { enabled: bool(f.enabled, d.faq.enabled), title: str(f.title, d.faq.title) },
    cta: {
      title: str(ct.title, d.cta.title),
      subtitle: str(ct.subtitle, d.cta.subtitle),
      button: str(ct.button, d.cta.button, 80),
    },
    stats: {
      enabled: bool(st.enabled, d.stats.enabled),
      items: list(st.items, d.stats.items, stat, 12).filter((i) => i.value || i.label),
    },
    signup: {
      badge: str(su.badge, d.signup.badge, 80),
      headline: str(su.headline, d.signup.headline),
      description: str(su.description, d.signup.description),
      chips: strList(su.chips, d.signup.chips, 10).filter((t) => t.trim()),
      stats: list(su.stats, d.signup.stats, stat, 4).filter((i) => i.value || i.label),
      title: str(su.title, d.signup.title, 80),
      packagesTitle: str(su.packagesTitle, d.signup.packagesTitle, 120),
      note: str(su.note, d.signup.note),
      defaultPackageKey: str(su.defaultPackageKey, d.signup.defaultPackageKey, 60),
      packages: packages.length > 0 ? packages : d.signup.packages,
    },
    chatbot: {
      enabled: bool(cb.enabled, d.chatbot.enabled),
      botName: str(cb.botName, d.chatbot.botName, 60),
      welcome: str(cb.welcome, d.chatbot.welcome),
      placeholder: str(cb.placeholder, d.chatbot.placeholder, 120),
      fallback: str(cb.fallback, d.chatbot.fallback),
      items: list<HpChatItem>(cb.items, d.chatbot.items, (i) => ({
        question: str(i.question, "", 300),
        answer: str(i.answer, "", 3000),
        keywords: strList(i.keywords, [], 30).map((k) => k.trim()).filter(Boolean),
      }), 200).filter((i) => i.question && i.answer),
    },
  };
}

// ---------------------------------------------------------------------------
// Chatbot matching (answers only from the admin-written Q&A list)
// ---------------------------------------------------------------------------

function normalizeText(text: string): string {
  return fromBanglaDigits(text)
    .toLowerCase()
    .replace(/[?？!।,.;:"'()\[\]{}\-–—_/\\|*~`@#$%^&+=<>]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokens(text: string): string[] {
  return normalizeText(text)
    .split(" ")
    .filter((t) => t.length > 1);
}

/** Shared-prefix check so "ডেলিভারির" matches "ডেলিভারি", "টাকা" matches "টাকার". */
function wordsMatch(a: string, b: string): boolean {
  if (a === b) return true;
  const short = a.length <= b.length ? a : b;
  const long = a.length <= b.length ? b : a;
  return short.length >= 2 && long.startsWith(short) && long.length - short.length <= 3;
}

/**
 * Returns the best matching Q&A item for a visitor message, or null when
 * nothing is similar enough (the widget then shows the fallback text).
 */
export function findChatbotAnswer(message: string, items: HpChatItem[]): HpChatItem | null {
  const text = normalizeText(message);
  if (!text) return null;
  const msgTokens = tokens(message);
  let best: { item: HpChatItem; score: number } | null = null;

  for (const item of items) {
    let score = 0;
    const q = normalizeText(item.question);
    if (q === text) score += 100;
    else if (q.includes(text) && text.length >= 4) score += 30;
    else if (text.includes(q) && q.length >= 4) score += 30;

    const qTokens = tokens(item.question);
    for (const t of msgTokens) {
      if (qTokens.some((qt) => wordsMatch(qt, t))) score += 3;
    }
    for (const kw of item.keywords) {
      const k = normalizeText(kw);
      if (!k) continue;
      if (k.includes(" ")) {
        if (text.includes(k)) score += 6;
      } else if (msgTokens.some((t) => wordsMatch(k, t))) {
        score += 5;
      }
    }
    if (!best || score > best.score) best = { item, score };
  }

  return best && best.score >= 5 ? best.item : null;
}
