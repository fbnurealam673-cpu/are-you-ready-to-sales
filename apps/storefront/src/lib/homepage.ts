import { DEFAULT_HOMEPAGE_CONTENT, normalizeHomepageContent, type HomepageContent } from "@repo/api-client";
import { API_BASE } from "./api-base";

export interface HomepageFaq {
  id: string;
  question: string;
  answer: string;
}

/** How often (seconds) the homepage re-reads dashboard changes. */
const REVALIDATE_SECONDS = 30;

async function getJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      next: { revalidate: REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

/**
 * Loads everything the homepage needs from the dashboard-managed API.
 * Falls back to the built-in Bangla defaults if the API is unreachable.
 */
export async function loadHomepageData(): Promise<{ content: HomepageContent; faqs: HomepageFaq[] | null }> {
  const [home, faqList] = await Promise.all([
    getJson<{ content: unknown }>("/api/v1/public/homepage"),
    getJson<Array<{ id: string; question: string; answer: string }>>("/api/v1/public/faqs"),
  ]);

  const content = home ? normalizeHomepageContent(home.content) : DEFAULT_HOMEPAGE_CONTENT;
  const faqs = Array.isArray(faqList)
    ? faqList
        .filter((f) => f && typeof f.question === "string" && typeof f.answer === "string")
        .map((f) => ({ id: String(f.id), question: f.question, answer: f.answer }))
    : null;

  return { content, faqs: faqs ?? FALLBACK_FAQS };
}

/** Shown only when the FAQ API cannot be reached (same text as the seeded FAQs). */
const FALLBACK_FAQS: HomepageFaq[] = [
  {
    id: "f1",
    question: "শুরু করতে কি টাকা লাগবে?",
    answer:
      "না, স্টার্টার প্যাকেজে একদম ফ্রিতে শুরু করতে পারবেন। কোনো স্টক কিনতে হবে না — অর্ডার পেলে আমরাই প্রোডাক্ট প্যাকিং করে কাস্টমারের কাছে পাঠিয়ে দিই। চাইলে পরে প্রিমিয়াম প্যাকেজ নিয়ে হোলসেল দামে প্রোডাক্ট নিতে পারবেন।",
  },
  {
    id: "f2",
    question: "লাভের টাকা কখন আর কিভাবে তুলব?",
    answer:
      "অর্ডার ডেলিভারি সম্পন্ন হলে আপনার লাভ সরাসরি ওয়ালেটে জমা হয়। ওয়ালেট থেকে বিকাশ, নগদ বা ব্যাংকে উত্তোলনের রিকোয়েস্ট দিলেই টাকা পাঠিয়ে দেওয়া হয়।",
  },
  {
    id: "f3",
    question: "ডেলিভারি চার্জ ও সময় কত?",
    answer:
      "ঢাকার ভেতরে সাধারণত ১-২ দিন এবং ঢাকার বাইরে ২-৩ দিনের মধ্যে ডেলিভারি হয়। ডেলিভারি চার্জ এলাকা অনুযায়ী অর্ডার করার সময় দেখানো হয়।",
  },
  {
    id: "f4",
    question: "পণ্যে সমস্যা থাকলে কী করব?",
    answer:
      "পণ্যে কোনো ত্রুটি বা ভুল পণ্য গেলে ডেলিভারির পর দ্রুত আমাদের হেল্পলাইনে জানান। যাচাই করে পণ্যটি পরিবর্তন বা রিটার্নের ব্যবস্থা করা হবে।",
  },
  {
    id: "f5",
    question: "নিজের ফেসবুক পেজ না থাকলেও কি পারব?",
    answer:
      "হ্যাঁ, পারবেন। ফেসবুক পেজ ছাড়াও আপনার ফ্রি ওয়েবসাইট লিংক, মেসেঞ্জার, হোয়াটসঅ্যাপ বা পরিচিতদের মাধ্যমে বিক্রি করতে পারবেন। পেজ খোলা ও মার্কেটিংয়ের জন্য আমরা গাইডও দিই।",
  },
  {
    id: "f6",
    question: "কিভাবে বিক্রি শুরু করব?",
    answer:
      "ফ্রিতে অ্যাকাউন্ট খুলুন, একটি প্যাকেজ বেছে নিন — অনুমোদনের পর আপনার স্টোর নিজস্ব সাবডোমেইনে সাথে সাথে চালু হয়ে যাবে।",
  },
  {
    id: "f7",
    question: "আমার কি নিজের প্রোডাক্ট লাগবে?",
    answer:
      "না! আমাদের প্ল্যাটফর্মে থাকা শত শত যাচাইকৃত পাইকারি ও ড্রপশিপিং প্রোডাক্ট কোনো স্টক না কিনেই সরাসরি বিক্রি করতে পারবেন।",
  },
  {
    id: "f8",
    question: "পেআউট কিভাবে কাজ করে?",
    answer:
      "অর্ডার ডেলিভারি সম্পন্ন হওয়ার সাথে সাথে আপনার লাভের অংশ আপনার ওয়ালেটে জমা হয় এবং বিকাশ, নগদ বা ব্যাংকে উত্তোলন করতে পারবেন।",
  },
  {
    id: "f9",
    question: "নিজের ডোমেইন ব্যবহার করা যাবে?",
    answer:
      "হ্যাঁ, সাথে সাথে ফ্রি সাবডোমেইন পাবেন এবং প্রিমিয়াম প্যাকেজে আপনার নিজস্ব ডোমেইন SSL সহ যুক্ত করতে পারবেন।",
  },
  {
    id: "f10",
    question: "প্রোডাক্ট ডেলিভারি কে করে?",
    answer:
      "আমাদের ফুলফিলমেন্ট টিম প্যাকেজিং থেকে শুরু করে স্টেডফাস্ট, পাঠাও ও রেডএক্স এর মাধ্যমে আপনার ব্র্যান্ডের নামে কাস্টমারের কাছে ডেলিভারি পৌঁছে দেয়।",
  },
];
