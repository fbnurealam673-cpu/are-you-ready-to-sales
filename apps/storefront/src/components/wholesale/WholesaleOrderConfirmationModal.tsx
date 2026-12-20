"use client";

import React from "react";
import { formatTaka } from "@repo/api-client";
import { CheckCircle2, Truck, FileText, Store } from "lucide-react";
import { WholesaleOrderConfirmation } from "./types";

interface WholesaleOrderConfirmationModalProps {
  order: WholesaleOrderConfirmation | null;
  onClose: () => void;
  onViewOrders: () => void;
}

export function WholesaleOrderConfirmationModal({
  order,
  onClose,
  onViewOrders,
}: WholesaleOrderConfirmationModalProps) {
  if (!order) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-center p-6 space-y-5">
        {/* Success Icon */}
        <div className="mx-auto w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center ring-8 ring-emerald-50">
          <CheckCircle2 className="w-9 h-9" />
        </div>

        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
            অর্ডার গ্রহণ করা হয়েছে &bull; ডিসপ্যাচের অপেক্ষায়
          </span>
          <h2 className="text-xl font-extrabold text-slate-900 mt-2">
            পাইকারি অর্ডার কনফার্ম হয়েছে!
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            আপনার অর্ডারটি আমাদের ওয়্যারহাউসে পৌঁছে গেছে। দ্রুত প্যাকিং করে পাঠানো হবে।
          </p>
        </div>

        {/* PO Number Box */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-left space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 font-medium">অর্ডার নম্বর:</span>
            <span className="text-xs font-mono font-bold text-brand bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
              {order.orderNumber}
            </span>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium">পেমেন্ট পদ্ধতি:</span>
            <span className="font-bold text-slate-800">
              {order.paymentMethod === "WALLET"
                ? "ওয়ালেট থেকে (পরিশোধিত)"
                : order.paymentMethod === "COD"
                ? "ক্যাশ অন ডেলিভারি"
                : "ব্যাংক ট্রান্সফার"}
            </span>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium">সর্বমোট:</span>
            <span className="font-extrabold text-slate-900 text-sm">
              {formatTaka(Number(order.totalAmount))}
            </span>
          </div>

          <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-200 text-slate-600">
            <span className="flex items-center gap-1">
              <Truck className="w-4 h-4 text-brand" />
              ডিসপ্যাচ হাব:
            </span>
            <span className="font-semibold text-slate-800">ঢাকা সেন্ট্রাল হাব</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            onClick={() => {
              onClose();
              onViewOrders();
            }}
            className="py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
          >
            <FileText className="w-4 h-4" />
            <span>অর্ডারগুলো দেখুন</span>
          </button>
          <button
            onClick={onClose}
            className="py-2.5 px-4 rounded-xl bg-brand hover:bg-brand-hover text-white font-bold text-xs shadow-md shadow-brand/20 flex items-center justify-center gap-1.5 transition-colors"
          >
            <Store className="w-4 h-4" />
            <span>আরও প্রোডাক্ট দেখুন</span>
          </button>
        </div>
      </div>
    </div>
  );
}
