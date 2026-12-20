/** Bangla labels for status / payment codes that come from the API. */

export const ORDER_STATUS_LABELS: Record<string, string> = {
  NEW: "নতুন",
  INVOICED: "ইনভয়েস হয়েছে",
  IN_COURIER: "কুরিয়ারে আছে",
  PARTIAL_DELIVERED: "আংশিক ডেলিভারি",
  DELIVERED: "ডেলিভারি হয়েছে",
  COMPLETE: "সম্পন্ন",
  COMPLETED: "সম্পন্ন",
  HOLD: "হোল্ডে আছে",
  CANCELLED: "বাতিল",
  UNMATCH: "যাচাই চলছে",
  EXCHANGE: "এক্সচেঞ্জ",
  RETURNED: "ফেরত এসেছে",
  REFUNDED: "টাকা ফেরত",
  PENDING_PAYMENT: "পেমেন্টের অপেক্ষায়",
  PAID: "পরিশোধিত",
  PROCESSING: "প্রসেসিং",
  SHIPPED: "পাঠানো হয়েছে",
  DISPATCHED: "পাঠানো হয়েছে",
};

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  COD: "ক্যাশ অন ডেলিভারি",
  BKASH: "বিকাশ",
  NAGAD: "নগদ",
  CARD: "কার্ড",
  WALLET: "ওয়ালেট",
  BANK_TRANSFER: "ব্যাংক ট্রান্সফার",
  CREDIT: "বাকিতে",
};

export const PAYMENT_STATUS_LABELS: Record<string, string> = {
  PAID: "পরিশোধিত",
  UNPAID: "বাকি",
  PENDING: "অপেক্ষমাণ",
  FAILED: "ব্যর্থ",
  CREDIT: "বাকিতে (ক্রেডিট)",
  REFUNDED: "ফেরত",
};

export const label = (map: Record<string, string>, code?: string | null) =>
  (code && map[code]) || code || "";
