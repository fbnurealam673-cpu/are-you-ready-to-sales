"use client";

import React, { useState, useEffect } from "react";
import { formatTaka, toBanglaDigits } from "@repo/api-client";
import { label, ORDER_STATUS_LABELS } from "../../../lib/labels";
import {
  Search,
  Truck,
  CheckCircle2,
  Clock,
  Package,
  AlertCircle,
  Loader2,
  ExternalLink,
  Star,
} from "lucide-react";

import { Input } from "@repo/ui";
import { API_BASE } from "../../../lib/api-base";
interface TrackOrderClientProps {
  storeSlug: string;
  initialOrderNumber?: string;
}

export function TrackOrderClient({
  storeSlug,
  initialOrderNumber = "",
}: TrackOrderClientProps) {
  const [orderNumber, setOrderNumber] = useState(initialOrderNumber);
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTracking = async (numberToFetch: string) => {
    if (!numberToFetch.trim()) return;
    setLoading(true);
    setError(null);
    setOrder(null);

    try {
      const res = await fetch(
        `${API_BASE}/api/v1/orders/track/${numberToFetch.trim()}`,
      );
      const data = await res.json();

      if (!res.ok) {
        throw new Error(res.status === 404 ? "অর্ডারটি পাওয়া যায়নি। অর্ডার নম্বরটি আবার দেখে নিন।" : "অর্ডারের তথ্য আনা যায়নি। আবার চেষ্টা করুন।");
      }

      setOrder(data);
    } catch (err: any) {
      setError(err.message || "অর্ডারের তথ্য আনা যায়নি। আবার চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrderNumber) {
      fetchTracking(initialOrderNumber);
    }
  }, [initialOrderNumber]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchTracking(orderNumber);
  };

  // Step indicator
  const getStepStatus = (currentStatus: string, stepIndex: number) => {
    const sequence = ["PENDING_PAYMENT", "PROCESSING", "SHIPPED", "DELIVERED"];
    const currentIndex = sequence.indexOf(currentStatus);

    if (currentStatus === "CANCELLED" || currentStatus === "RETURNED") {
      return "failed";
    }

    if (currentIndex >= stepIndex) return "completed";
    if (currentIndex === stepIndex - 1) return "current";
    return "upcoming";
  };

  return (
    <div className="space-y-6">
      {/* Search Input Bar */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1 min-w-0">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3.5" />
          <Input
            type="text"
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="অর্ডার নম্বর (যেমন: ORD-...)"
            aria-label="অর্ডার নম্বর"
            className="w-full text-xs font-mono pl-10 pr-3 sm:pr-4 uppercase min-w-0"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-4 sm:px-6 py-3 rounded-2xl font-bold text-xs bg-primary text-primary-foreground hover:bg-primary/90 flex items-center gap-2 shadow-sm disabled:opacity-50 shrink-0"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin shrink-0" /> : "ট্র্যাক করুন"}
        </button>
      </form>

      {/* Error Message */}
      {error && (
        <div className="p-4 bg-destructive/5 border border-destructive/20 rounded-2xl flex items-center gap-3 text-xs text-destructive">
          <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Tracking Result View */}
      {order && (
        <div className="bg-card rounded-2xl sm:rounded-3xl border border-border shadow-sm p-4 sm:p-6 md:p-8 space-y-6 sm:space-y-8">
          {/* Header Info */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 border-b border-slate-100 pb-4 sm:pb-6">
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                অর্ডার ট্র্যাকিং
              </span>
              <h2 className="text-lg sm:text-xl font-extrabold text-foreground font-mono break-all">
                {order.orderNumber}
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                অর্ডারের তারিখ: {new Date(order.createdAt).toLocaleDateString("bn-BD")} • গন্তব্য: {order.recipientCity || "বাংলাদেশ"}
              </p>
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-primary/5 text-primary border border-primary/20 self-start sm:self-auto shrink-0">
              <Clock className="h-3.5 w-3.5 shrink-0" />
              অবস্থা: {label(ORDER_STATUS_LABELS, order.status)}
            </div>
          </div>

          {/* Courier Banner if Shipped */}
          {order.courierName && (
            <div className="p-3.5 sm:p-4 rounded-2xl bg-muted/50 border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <Truck className="h-5 w-5 sm:h-6 sm:w-6 text-primary flex-shrink-0" />
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-foreground truncate">
                    {order.courierName} কুরিয়ারে পাঠানো হয়েছে
                  </h4>
                  <p className="text-xs font-mono text-muted-foreground break-all">
                    ট্র্যাকিং নম্বর: <strong>{order.trackingNumber || "দেওয়া হয়েছে"}</strong>
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Timeline */}
          <div className="py-2 sm:py-4">
            <div className="grid grid-cols-4 gap-1 sm:gap-2 text-center">
              {[
                { title: "অর্ডার হয়েছে", icon: CheckCircle2, step: 0 },
                { title: "প্রসেসিং", icon: Package, step: 1 },
                { title: "পাঠানো হয়েছে", icon: Truck, step: 2 },
                { title: "ডেলিভারি হয়েছে", icon: CheckCircle2, step: 3 },
              ].map((item, idx) => {
                const status = getStepStatus(order.status, item.step);
                const isCompleted = status === "completed";
                const isCurrent = status === "current";

                return (
                  <div key={idx} className="space-y-1.5 sm:space-y-2 flex flex-col items-center min-w-0">
                    <div
                      className={`h-8 w-8 sm:h-10 sm:w-10 rounded-full flex items-center justify-center transition-all shrink-0 ${
                        isCompleted
                          ? "bg-emerald-600 text-primary-foreground shadow-sm"
                          : isCurrent
                            ? "bg-primary text-primary-foreground hover:bg-primary/90 text-primary-foreground ring-4 ring-ring"
                            : "bg-muted text-slate-400"
                      }`}
                    >
                      <item.icon className="h-4 w-4 sm:h-5 sm:w-5" />
                    </div>
                    <span
                      className={`text-[10px] sm:text-xs font-semibold block truncate max-w-full px-0.5 ${
                        isCompleted || isCurrent
                          ? "text-foreground font-bold"
                          : "text-slate-400"
                      }`}
                    >
                      {item.title}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Items Summary */}
          <div className="pt-6 border-t border-slate-100 space-y-3">
            <h4 className="text-xs font-bold text-slate-700">কেনা পণ্যসমূহ</h4>
            <div className="divide-y divide-border/60 text-xs">
              {order.items?.map((item: any) => (
                <div key={item.id} className="py-2.5 flex justify-between items-center">
                  <span className="font-medium text-slate-800">
                    {item.title} × {toBanglaDigits(item.quantity)}
                  </span>
                  <span className="font-bold text-foreground">
                    {formatTaka(Number(item.totalPrice ?? 0))}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Delivered Callout: Leave a Review */}
          {(order.status === "DELIVERED" || order.status === "COMPLETED") && (
            <div className="pt-6 border-t border-slate-100">
              <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-amber-100 text-amber-700 rounded-xl">
                    <Star className="h-5 w-5 fill-amber-400 text-amber-500" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-foreground">
                      আপনার পার্সেল সফলভাবে ডেলিভারি হয়েছে!
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      পণ্য, বিক্রেতার সেবা ও ডেলিভারি নিয়ে আপনার মতামত দিন।
                    </p>
                  </div>
                </div>

                <a
                  href={`/${storeSlug}/review?${
                    order.reviewToken ? `token=${order.reviewToken}` : `orderNumber=${order.orderNumber}`
                  }`}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs shadow-xs hover:bg-slate-800 transition-colors shrink-0"
                >
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  রিভিউ লিখুন
                </a>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
