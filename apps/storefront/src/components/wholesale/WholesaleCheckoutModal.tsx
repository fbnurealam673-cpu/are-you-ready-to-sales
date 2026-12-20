"use client";

import React, { useState, useEffect } from "react";
import { formatTaka, toBanglaDigits } from "@repo/api-client";
import { X, Lock, AlertCircle, Truck, CreditCard, Wallet, Landmark, ShieldCheck, ClipboardCheck } from "lucide-react";
import { ResellerUser, WholesaleCartItem, WholesaleOrderConfirmation } from "./types";

interface WholesaleCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: WholesaleCartItem[];
  user: ResellerUser | null;
  walletBalance: number;
  onOpenLogin: () => void;
  onOrderSuccess: (order: WholesaleOrderConfirmation) => void;
}

export function WholesaleCheckoutModal({
  isOpen,
  onClose,
  items,
  user,
  walletBalance,
  onOpenLogin,
  onOrderSuccess,
}: WholesaleCheckoutModalProps) {
  const [recipientName, setRecipientName] = useState(user?.fullName || "");
  const [companyName, setCompanyName] = useState(user?.storeName || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"WALLET" | "COD" | "BANK_TRANSFER">("COD");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fill in the signed-in seller's details when the form opens.
  useEffect(() => {
    if (!isOpen || !user) return;
    setRecipientName((v) => v || user.fullName || "");
    setCompanyName((v) => v || user.storeName || "");
    setPhone((v) => v || user.phone || "");
  }, [isOpen, user]);

  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const shippingFee = subtotal >= 5000 || subtotal === 0 ? 0 : 120;
  const totalAmount = subtotal + shippingFee;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onOpenLogin();
      return;
    }

    if (paymentMethod === "WALLET" && walletBalance < totalAmount) {
      setError(`Insufficient wallet balance (৳${walletBalance.toLocaleString()}). Please select COD or Bank Transfer.`);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const token =
        localStorage.getItem("wholesale_token") ||
        localStorage.getItem("student_token") ||
        "";

      const payload = {
        paymentMethod,
        shippingAddress: {
          recipientName,
          fullName: recipientName,
          phone,
          companyName,
          addressLine: address,
          address,
          city,
          postalCode,
        },
        items: items.map((i) => ({
          masterProductId: i.product.id,
          quantity: i.quantity,
        })),
        notes: notes.trim() || undefined,
      };

      const res = await fetch("/api/v1/student/wholesale/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error((Array.isArray(data.message) ? data.message.join(", ") : data.message) || "অর্ডার জমা দেওয়া যায়নি। আবার চেষ্টা করুন।");
      }

      onOrderSuccess(data);
      onClose();
    } catch (err: any) {
      setError(err.message || "অর্ডার করার সময় একটি সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-8">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand text-white flex items-center justify-center shadow-sm">
              <ClipboardCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 leading-tight">
                পাইকারি অর্ডার কনফার্ম করুন
              </h2>
              <p className="text-xs text-slate-500">
                সেন্ট্রাল ওয়্যারহাউস থেকে সরাসরি ডেলিভারি &bull; আপনার ব্র্যান্ডের নামে প্যাকিং
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="w-8 h-8 rounded-lg hover:bg-slate-200/70 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Not Logged In Warning Banner */}
        {!user && (
          <div className="p-4 bg-amber-50 border-b border-amber-200/80 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-xs text-amber-900 font-medium">
              <Lock className="w-5 h-5 text-amber-700 shrink-0" />
              <span>
                পাইকারি অর্ডার করতে আপনার অ্যাকাউন্টে লগিন করুন।
              </span>
            </div>
            <button
              onClick={onOpenLogin}
              className="px-3.5 py-1.5 rounded-lg bg-amber-700 hover:bg-amber-800 text-white font-bold text-xs shadow-2xs whitespace-nowrap"
            >
              এখনই লগিন করুন
            </button>
          </div>
        )}

        {error && (
          <div className="mx-6 mt-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handlePlaceOrder} className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Left Form: Address & Payment (7 Cols) */}
          <div className="md:col-span-7 space-y-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-brand" />
                ১. ডেলিভারির তথ্য
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">যোগাযোগকারীর নাম</label>
                  <input
                    type="text"
                    required
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:border-brand outline-none"
                    placeholder="আপনার নাম"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">ব্যবসা / দোকানের নাম</label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:border-brand outline-none"
                    placeholder="দোকানের নাম"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">মোবাইল নম্বর</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:border-brand outline-none"
                    placeholder="০১৭XXXXXXXX"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">ডেলিভারি ঠিকানা</label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:border-brand outline-none"
                    placeholder="বাসা, রোড, এলাকা"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">শহর / জেলা</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:border-brand outline-none"
                    placeholder="যেমন: ঢাকা"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">পোস্ট কোড</label>
                  <input
                    type="text"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:border-brand outline-none"
                    placeholder="যেমন: ১২১২"
                  />
                </div>
              </div>
            </div>

            {/* Payment Method Selection */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-brand" />
                ২. পেমেন্ট পদ্ধতি
              </h3>
              <div className="space-y-2">
                {/* Wallet Balance Option */}
                <label
                  className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                    paymentMethod === "WALLET"
                      ? "border-brand bg-blue-50/50 ring-1 ring-brand"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="WALLET"
                    checked={paymentMethod === "WALLET"}
                    onChange={() => setPaymentMethod("WALLET")}
                    className="mt-0.5 text-brand focus:ring-brand"
                  />
                  <div className="flex-1 text-xs">
                    <div className="flex items-center justify-between font-bold text-slate-900">
                      <span className="flex items-center gap-1.5">
                        <Wallet className="w-4 h-4 text-brand" />
                        ওয়ালেট ব্যালেন্স
                      </span>
                      <span className="text-emerald-700 font-bold">
                        আছে: {formatTaka(walletBalance)}
                      </span>
                    </div>
                    <p className="text-slate-500 text-[11px] mt-0.5">
                      আপনার ওয়ালেটের আয় থেকে সাথে সাথে কেটে নেওয়া হবে।
                    </p>
                  </div>
                </label>

                {/* Cash on Delivery Option */}
                <label
                  className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                    paymentMethod === "COD"
                      ? "border-brand bg-blue-50/50 ring-1 ring-brand"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="COD"
                    checked={paymentMethod === "COD"}
                    onChange={() => setPaymentMethod("COD")}
                    className="mt-0.5 text-brand focus:ring-brand"
                  />
                  <div className="flex-1 text-xs">
                    <div className="flex items-center justify-between font-bold text-slate-900">
                      <span className="flex items-center gap-1.5">
                        <Truck className="w-4 h-4 text-emerald-600" />
                        ক্যাশ অন ডেলিভারি
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                        জনপ্রিয়
                      </span>
                    </div>
                    <p className="text-slate-500 text-[11px] mt-0.5">
                      পণ্য হাতে পেয়ে টাকা পরিশোধ করুন।
                    </p>
                  </div>
                </label>

                {/* Direct Bank Transfer Option */}
                <label
                  className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                    paymentMethod === "BANK_TRANSFER"
                      ? "border-brand bg-blue-50/50 ring-1 ring-brand"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="BANK_TRANSFER"
                    checked={paymentMethod === "BANK_TRANSFER"}
                    onChange={() => setPaymentMethod("BANK_TRANSFER")}
                    className="mt-0.5 text-brand focus:ring-brand"
                  />
                  <div className="flex-1 text-xs">
                    <div className="flex items-center justify-between font-bold text-slate-900">
                      <span className="flex items-center gap-1.5">
                        <Landmark className="w-4 h-4 text-blue-600" />
                        ব্যাংক ট্রান্সফার
                      </span>
                    </div>
                    <p className="text-slate-500 text-[11px] mt-0.5">
                      সিটি ব্যাংক হিসাব: 150248291001 &bull; রাউটিং: 225260783
                    </p>
                  </div>
                </label>
              </div>
            </div>

            {/* Order Notes */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">
                অর্ডার নোট (ঐচ্ছিক)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="যেমন: শুধু আমার দোকানের ইনভয়েস দিয়ে পাঠাবেন। ভঙ্গুর পণ্য।"
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:border-brand outline-none"
              />
            </div>
          </div>

          {/* Right Column: Order Review & Confirmation (5 Cols) */}
          <div className="md:col-span-5 bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col justify-between space-y-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3 flex items-center justify-between">
                <span>অর্ডার সারাংশ</span>
                <span className="text-[11px] text-brand font-semibold">{toBanglaDigits(items.length)}টি প্রোডাক্ট</span>
              </h3>

              {/* Items scroll */}
              <div className="max-h-48 overflow-y-auto space-y-2 pr-1 divide-y divide-slate-100">
                {items.map((i) => (
                  <div key={i.product.id} className="pt-2 first:pt-0 flex items-center gap-2.5">
                    <img
                      src={i.product.image}
                      alt={i.product.title}
                      className="w-10 h-10 rounded-lg object-cover border border-slate-200 bg-white flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0 text-xs">
                      <p className="font-semibold text-slate-900 truncate">{i.product.title}</p>
                      <div className="text-[11px] text-slate-500">
                        {toBanglaDigits(i.quantity)} &times; {formatTaka(i.product.price)}
                      </div>
                    </div>
                    <span className="text-xs font-bold text-slate-900">
                      {formatTaka(i.quantity * i.product.price)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Cost Calculations */}
              <div className="pt-4 border-t border-slate-200 space-y-1.5 text-xs text-slate-600 mt-4">
                <div className="flex justify-between">
                  <span>পাইকারি মোট</span>
                  <span className="font-semibold text-slate-900">{formatTaka(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>ডেলিভারি চার্জ</span>
                  <span className="font-semibold text-slate-900">
                    {shippingFee === 0 ? "ফ্রি" : formatTaka(shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-extrabold text-slate-900 pt-2 border-t border-slate-200">
                  <span>পরিশোধযোগ্য মোট</span>
                  <span className="text-brand">{formatTaka(totalAmount)}</span>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="space-y-2">
              <button
                type="submit"
                disabled={loading || !user}
                className="w-full py-3 rounded-xl bg-brand hover:bg-brand-hover text-white font-bold text-sm shadow-md shadow-brand/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>অর্ডার কনফার্ম করুন</span>
                  </>
                )}
              </button>
              <div className="flex items-center justify-center gap-2 text-[10px] text-slate-500 text-center">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>নিরাপদ ও নিশ্চিত পাইকারি অর্ডার</span>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
