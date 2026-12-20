"use client";

import React, { useEffect, useState } from "react";
import { formatTaka, toBanglaDigits } from "@repo/api-client";
import { Package, RefreshCw, X, Lock, Receipt, ChevronUp, ChevronDown } from "lucide-react";
import { ResellerUser, WholesaleOrderConfirmation } from "./types";

const STATUS_LABELS: Record<string, string> = {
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

const PAYMENT_LABELS: Record<string, string> = {
  WALLET: "ওয়ালেট",
  COD: "ক্যাশ অন ডেলিভারি",
  BANK_TRANSFER: "ব্যাংক ট্রান্সফার",
  CREDIT: "বাকিতে",
};

const PAYMENT_STATUS_LABELS: Record<string, string> = {
  PAID: "পরিশোধিত",
  UNPAID: "বাকি",
  CREDIT: "বাকিতে (ক্রেডিট)",
  REFUNDED: "ফেরত",
};

interface MyOrdersDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  user: ResellerUser | null;
  onOpenLogin: () => void;
}

export function MyOrdersDrawer({
  isOpen,
  onClose,
  user,
  onOpenLogin,
}: MyOrdersDrawerProps) {
  const [orders, setOrders] = useState<WholesaleOrderConfirmation[]>([]);
  const [loading, setLoading] = useState(false);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  const fetchOrders = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const token =
        localStorage.getItem("wholesale_token") ||
        localStorage.getItem("student_token") ||
        "";
      const res = await fetch("/api/v1/student/wholesale/orders", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (res.ok && data.items) {
        setOrders(data.items);
      }
    } catch (e) {
      console.error("Failed to load wholesale orders", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && user) {
      fetchOrders();
    }
  }, [isOpen, user]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity duration-300"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-lg bg-white shadow-2xl flex flex-col border-l border-slate-200">
          {/* Header */}
          <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-brand flex items-center justify-center border border-blue-200/60">
                <Package className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900 leading-tight">
                  আমার পাইকারি অর্ডার
                </h2>
                <p className="text-xs text-slate-500">
                  {user ? user.fullName : "অর্ডারের ইতিহাস"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {user && (
                <button
                  onClick={fetchOrders}
                  disabled={loading}
                  className="w-8 h-8 rounded-lg hover:bg-slate-200/70 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors"
                  title="রিফ্রেশ করুন"
                  aria-label="রিফ্রেশ করুন"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
                </button>
              )}
              <button
                onClick={onClose}
                aria-label="বন্ধ করুন"
                className="w-8 h-8 rounded-lg hover:bg-slate-200/70 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-5">
            {!user ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-500">
                <div className="w-14 h-14 rounded-2xl bg-blue-50 text-brand flex items-center justify-center mb-3">
                  <Lock className="w-7 h-7" />
                </div>
                <h3 className="font-bold text-slate-800 text-sm">লগিন করা প্রয়োজন</h3>
                <p className="text-xs text-slate-500 max-w-xs mt-1 mb-4">
                  আপনার আগের অর্ডার ও ট্র্যাকিং দেখতে অ্যাকাউন্টে লগিন করুন।
                </p>
                <button
                  onClick={onOpenLogin}
                  className="px-4 py-2 rounded-xl bg-brand hover:bg-brand-hover text-white font-bold text-xs shadow-sm transition-colors"
                >
                  লগিন করুন
                </button>
              </div>
            ) : loading ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400">
                <div className="w-8 h-8 border-3 border-brand/20 border-t-brand rounded-full animate-spin mb-3"></div>
                <p className="text-xs font-semibold">অর্ডার লোড হচ্ছে...</p>
              </div>
            ) : orders.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-500">
                <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
                  <Receipt className="w-7 h-7" />
                </div>
                <h3 className="font-bold text-slate-800 text-sm">এখনো কোনো অর্ডার নেই</h3>
                <p className="text-xs text-slate-500 max-w-xs mt-1">
                  আপনি এখনো কোনো পাইকারি অর্ডার করেননি। ক্যাটালগ থেকে প্রোডাক্ট বেছে অর্ডার শুরু করুন!
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((o) => {
                  const isExpanded = expandedOrderId === o.id;
                  const dateStr = new Date(o.createdAt).toLocaleDateString("bn-BD", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  });
                  return (
                    <div
                      key={o.id}
                      className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs hover:border-slate-300 transition-all"
                    >
                      {/* Top Summary Bar */}
                      <div className="p-4 bg-slate-50/60 border-b border-slate-100 flex items-center justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-mono font-bold text-slate-900">
                              {o.orderNumber}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                o.status === "DELIVERED"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : o.status === "DISPATCHED"
                                  ? "bg-blue-100 text-blue-800"
                                  : "bg-amber-100 text-amber-800"
                              }`}
                            >
                              {STATUS_LABELS[o.status] || o.status}
                            </span>
                          </div>
                          <span className="text-[11px] text-slate-500 mt-0.5 block">
                            {dateStr} &bull; {PAYMENT_LABELS[o.paymentMethod] || o.paymentMethod}
                          </span>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-extrabold text-brand">
                            {formatTaka(Number(o.totalAmount))}
                          </div>
                          <span className="text-[10px] text-slate-500">
                            {toBanglaDigits(o.items?.length || 0)}টি প্রোডাক্ট
                          </span>
                        </div>
                      </div>

                      {/* Items details toggle */}
                      <div className="p-4">
                        <button
                          onClick={() => setExpandedOrderId(isExpanded ? null : o.id)}
                          className="w-full text-xs font-semibold text-slate-600 hover:text-brand flex items-center justify-between"
                        >
                          <span>{isExpanded ? "প্রোডাক্টগুলো লুকান" : "অর্ডারের প্রোডাক্টগুলো দেখুন"}</span>
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>

                        {isExpanded && (
                          <div className="mt-3 pt-3 border-t border-slate-100 space-y-2.5">
                            {o.items?.map((item) => (
                              <div
                                key={item.id}
                                className="flex items-center justify-between text-xs py-1"
                              >
                                <div className="min-w-0 pr-2">
                                  <p className="font-semibold text-slate-800 truncate">
                                    {item.masterProduct?.title || "প্রোডাক্ট"}
                                  </p>
                                  <span className="text-[11px] text-slate-500">
                                    পরিমাণ: {toBanglaDigits(item.quantity)} &times; {formatTaka(Number(item.unitPrice))}
                                  </span>
                                </div>
                                <span className="font-bold text-slate-900 whitespace-nowrap">
                                  {formatTaka(Number(item.totalPrice))}
                                </span>
                              </div>
                            ))}

                            <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500 flex justify-between">
                              <span>ডেলিভারি চার্জ: {formatTaka(Number(o.shippingFee))}</span>
                              <span className="font-semibold text-slate-700">
                                পেমেন্ট: {PAYMENT_STATUS_LABELS[o.paymentStatus] || o.paymentStatus}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
