import { WinWholesaleShop } from "../../components/wholesale/WinWholesaleShop";
import { loadHomepageData } from "../../lib/homepage";

/** Re-read dashboard changes at most every 30 seconds. */
export const revalidate = 30;

export const metadata = {
  title: "পাইকারি ও ড্রপশিপিং প্ল্যাটফর্ম | স্টক ছাড়াই অনলাইন ব্যবসা",
  description:
    "সরাসরি ফ্যাক্টরি দামে যাচাইকৃত প্রোডাক্ট নিন, স্টক ছাড়াই নিজের ব্র্যান্ডে বিক্রি করুন। প্যাকিং ও সারা দেশে ডেলিভারি আমাদের।",
};

export default async function WholesalePage() {
  const { content, faqs } = await loadHomepageData();
  return <WinWholesaleShop content={content} faqs={faqs} />;
}
