"use client";

import React, { useEffect, useState } from "react";
import { X, AlertCircle, Mail, Lock, LogIn, UserPlus } from "lucide-react";
import { ResellerUser } from "./types";

interface ResellerLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: ResellerUser, token: string) => void;
  /** Opens the "account khulun" (sign-up with packages) popup. */
  onOpenSignup?: () => void;
  siteName?: string;
}

export function ResellerLoginModal({
  isOpen,
  onClose,
  onLoginSuccess,
  onOpenSignup,
  siteName,
}: ResellerLoginModalProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          res.status === 401
            ? "ইমেইল বা পাসওয়ার্ড সঠিক নয়"
            : "লগিন করা যায়নি। একটু পরে আবার চেষ্টা করুন।",
        );
      }
      localStorage.setItem("wholesale_token", data.accessToken);
      localStorage.setItem("student_token", data.accessToken);
      localStorage.setItem("wholesale_user", JSON.stringify(data.user));
      onLoginSuccess(data.user, data.accessToken);
      setPassword("");
      onClose();
    } catch (err: any) {
      setError(err.message || "লগিন করা যায়নি। আবার চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50/70">
          <div className="min-w-0">
            <h3 id="login-title" className="text-lg font-bold text-slate-900 leading-tight">
              লগিন করুন
            </h3>
            <p className="text-sm text-slate-500 truncate">
              {siteName ? `${siteName} অ্যাকাউন্টে প্রবেশ করুন` : "আপনার অ্যাকাউন্টে প্রবেশ করুন"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="w-9 h-9 rounded-lg hover:bg-slate-200/70 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mx-5 mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="p-5 space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-sm font-semibold text-slate-700 mb-1">
              ইমেইল
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="আপনার ইমেইল"
                className="w-full pl-9 pr-3 py-2.5 text-base sm:text-sm rounded-xl border border-slate-200 focus:border-brand focus:ring-2 focus:ring-brand/20 outline-none text-slate-900 transition-all"
              />
            </div>
          </div>

          <div>
            <label htmlFor="login-password" className="block text-sm font-semibold text-slate-700 mb-1">
              পাসওয়ার্ড
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input
                id="login-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2.5 text-base sm:text-sm rounded-xl border border-slate-200 focus:border-brand focus:ring-2 focus:ring-brand/20 outline-none text-slate-900 transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-brand hover:bg-brand-hover text-white text-base font-bold shadow-md shadow-brand/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                <span>লগিন</span>
              </>
            )}
          </button>
        </form>

        {onOpenSignup && (
          <div className="px-5 pb-5 -mt-1">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSignup();
              }}
              className="w-full py-2.5 rounded-xl border border-slate-200 hover:border-brand hover:text-brand text-slate-700 text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              <span>অ্যাকাউন্ট নেই? নতুন অ্যাকাউন্ট খুলুন</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
