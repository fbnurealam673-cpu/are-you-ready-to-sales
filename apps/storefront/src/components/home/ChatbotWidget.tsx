"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Bot, MessageCircle, Phone, Send, X } from "lucide-react";
import {
  findChatbotAnswer,
  phoneHref,
  toBanglaDigits,
  whatsappHref,
  type HomepageContent,
} from "@repo/api-client";

interface ChatMessage {
  id: number;
  from: "bot" | "user";
  text: string;
  showContact?: boolean;
}

interface ChatbotWidgetProps {
  chatbot: HomepageContent["chatbot"];
  helplinePhone: string;
  whatsappNumber: string;
}

/**
 * Floating chat assistant. It answers ONLY from the question/answer list the
 * admin writes in the dashboard; anything else gets the fallback message with
 * the helpline / WhatsApp buttons.
 */
export function ChatbotWidget({ chatbot, helplinePhone, whatsappNumber }: ChatbotWidgetProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const nextId = useRef(1);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([{ id: nextId.current++, from: "bot", text: chatbot.welcome }]);
    }
    if (open) window.setTimeout(() => inputRef.current?.focus(), 50);
  }, [open, messages.length, chatbot.welcome]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current);
  }, []);

  const askedQuestions = useMemo(
    () => new Set(messages.filter((m) => m.from === "user").map((m) => m.text)),
    [messages],
  );
  const suggestions = chatbot.items.filter((i) => !askedQuestions.has(i.question)).slice(0, 4);

  if (!chatbot.enabled) return null;

  const tel = phoneHref(helplinePhone);
  const wa = whatsappHref(whatsappNumber);

  const send = (text: string) => {
    const question = text.trim();
    if (!question || typing) return;
    setMessages((m) => [...m, { id: nextId.current++, from: "user", text: question }]);
    setInput("");
    setTyping(true);
    const match = findChatbotAnswer(question, chatbot.items);
    timer.current = window.setTimeout(() => {
      setTyping(false);
      setMessages((m) => [
        ...m,
        match
          ? { id: nextId.current++, from: "bot", text: match.answer }
          : { id: nextId.current++, from: "bot", text: chatbot.fallback, showContact: true },
      ]);
    }, 600);
  };

  return (
    <>
      {open && (
        <div
          role="dialog"
          aria-label={`${chatbot.botName} চ্যাট`}
          className="fixed z-[55] inset-x-3 bottom-24 sm:inset-x-auto sm:right-6 sm:w-[380px] h-[min(560px,calc(100dvh-8rem))] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200"
        >
          {/* Header */}
          <div className="bg-brand text-white px-4 py-3 flex items-center gap-3">
            <span className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center shrink-0">
              <Bot className="w-5 h-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-bold leading-tight truncate">{chatbot.botName}</p>
              <p className="text-xs text-blue-100 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400" /> অনলাইন
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="চ্যাট বন্ধ করুন"
              className="w-9 h-9 rounded-lg hover:bg-white/15 flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages */}
          <div ref={listRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50" aria-live="polite">
            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.from === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line ${
                    m.from === "user"
                      ? "bg-brand text-white rounded-br-md"
                      : "bg-white text-gray-800 border border-gray-200 rounded-bl-md"
                  }`}
                >
                  {m.text}
                  {m.showContact && (tel || wa) && (
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {tel && (
                        <a
                          href={tel}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand text-white text-xs font-bold"
                        >
                          <Phone className="w-3.5 h-3.5" /> {toBanglaDigits(helplinePhone)}
                        </a>
                      )}
                      {wa && (
                        <a
                          href={wa}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-bold"
                        >
                          <MessageCircle className="w-3.5 h-3.5" /> হোয়াটসঅ্যাপ
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {typing && (
              <div className="flex justify-start" aria-label="লিখছে">
                <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-md px-4 py-3 flex gap-1">
                  {[0, 1, 2].map((d) => (
                    <span
                      key={d}
                      className="w-2 h-2 rounded-full bg-gray-400 animate-bounce"
                      style={{ animationDelay: `${d * 150}ms` }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Suggestions */}
          {suggestions.length > 0 && (
            <div className="px-3 pt-2 pb-1 flex gap-2 overflow-x-auto bg-white border-t border-gray-100">
              {suggestions.map((s) => (
                <button
                  key={s.question}
                  type="button"
                  onClick={() => send(s.question)}
                  className="shrink-0 px-3 py-1.5 rounded-full border border-brand/30 text-brand text-xs font-semibold hover:bg-brand/5 whitespace-nowrap"
                >
                  {s.question}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="p-3 bg-white flex gap-2"
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={chatbot.placeholder}
              maxLength={300}
              aria-label="আপনার প্রশ্ন"
              className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border border-gray-200 text-base sm:text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
            <button
              type="submit"
              disabled={!input.trim() || typing}
              aria-label="পাঠান"
              className="w-11 h-11 shrink-0 rounded-xl bg-brand text-white flex items-center justify-center disabled:opacity-40"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      )}

      {/* Floating button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "চ্যাট বন্ধ করুন" : "চ্যাটে প্রশ্ন করুন"}
        aria-expanded={open}
        className="fixed z-[55] bottom-5 right-4 sm:bottom-6 sm:right-6 w-14 h-14 rounded-full bg-brand text-white shadow-xl shadow-brand/30 flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
      >
        {open ? <X className="w-6 h-6" /> : <MessageCircle className="w-7 h-7" />}
      </button>
    </>
  );
}
