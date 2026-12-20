import React, { useEffect, useState } from "react";
import { HelpCircle, Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { apiClient } from "@repo/api-client";
import {
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  toast,
} from "@repo/ui";

interface FaqRecord {
  id: string;
  question: string;
  answer: string;
  category: string | null;
  sortOrder: number;
  isActive: boolean;
}

const inputCls =
  "w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30";

/** FAQ shown on the homepage "সাধারণ প্রশ্ন" section (real data from the API). */
export default function FaqsPage() {
  const token = localStorage.getItem("admin_token") || "";
  const [faqs, setFaqs] = useState<FaqRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<FaqRecord | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const list = await apiClient.cms.listFaqs(token);
      setFaqs(list as FaqRecord[]);
    } catch (err: any) {
      toast.error(err?.message || "FAQ লোড করা যায়নি");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const openNew = () => {
    setEditing(null);
    setQuestion("");
    setAnswer("");
    setSortOrder(String(faqs.length ? Math.max(...faqs.map((f) => f.sortOrder)) + 1 : 1));
    setIsActive(true);
    setIsModalOpen(true);
  };

  const openEdit = (f: FaqRecord) => {
    setEditing(f);
    setQuestion(f.question);
    setAnswer(f.answer);
    setSortOrder(String(f.sortOrder));
    setIsActive(f.isActive);
    setIsModalOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !answer.trim()) return;
    setSaving(true);
    try {
      const order = Math.max(0, Math.round(Number(sortOrder) || 0));
      if (editing) {
        await apiClient.cms.updateFaq(
          editing.id,
          { question: question.trim(), answer: answer.trim(), sortOrder: order, isActive },
          token,
        );
        toast.success("প্রশ্নটি আপডেট হয়েছে");
      } else {
        const created = await apiClient.cms.createFaq(
          { question: question.trim(), answer: answer.trim(), sortOrder: order, category: "হোমপেজ" },
          token,
        );
        if (!isActive) await apiClient.cms.updateFaq(created.id, { isActive: false }, token);
        toast.success("নতুন প্রশ্ন যোগ হয়েছে");
      }
      setIsModalOpen(false);
      load();
    } catch (err: any) {
      toast.error(err?.message || "সেভ করা যায়নি");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (f: FaqRecord) => {
    try {
      await apiClient.cms.updateFaq(f.id, { isActive: !f.isActive }, token);
      setFaqs((list) => list.map((x) => (x.id === f.id ? { ...x, isActive: !x.isActive } : x)));
    } catch (err: any) {
      toast.error(err?.message || "পরিবর্তন করা যায়নি");
    }
  };

  const remove = async (f: FaqRecord) => {
    if (!window.confirm(`"${f.question}" প্রশ্নটি মুছে ফেলতে চান?`)) return;
    try {
      await apiClient.cms.deleteFaq(f.id, token);
      setFaqs((list) => list.filter((x) => x.id !== f.id));
      toast.success("মুছে ফেলা হয়েছে");
    } catch (err: any) {
      toast.error(err?.message || "মুছে ফেলা যায়নি");
    }
  };

  const q = search.trim().toLowerCase();
  const filtered = faqs.filter(
    (f) => !q || f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q),
  );

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
            <HelpCircle className="h-6 w-6 text-primary" />
            প্রশ্নোত্তর (FAQ)
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            হোমপেজের "সাধারণ প্রশ্ন" সেকশনে এই প্রশ্ন-উত্তরগুলো দেখাবে। শুধু "চালু" থাকাগুলো ওয়েবসাইটে দেখা যাবে।
          </p>
        </div>
        <Button size="sm" onClick={openNew} className="text-sm flex items-center gap-1.5">
          <Plus className="h-4 w-4" /> নতুন প্রশ্ন
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="প্রশ্ন বা উত্তর খুঁজুন..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`${inputCls} pl-9`}
        />
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-muted-foreground py-10 justify-center">
          <Loader2 className="w-5 h-5 animate-spin" /> লোড হচ্ছে...
        </div>
      ) : filtered.length === 0 ? (
        <p className="text-sm text-muted-foreground py-10 text-center">কোনো প্রশ্ন পাওয়া যায়নি।</p>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <div key={item.id} className="p-4 rounded-xl border border-border bg-card space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono text-muted-foreground">ক্রম: {item.sortOrder}</span>
                <Badge variant={item.isActive ? "default" : "secondary"} className="text-[11px]">
                  {item.isActive ? "চালু" : "বন্ধ"}
                </Badge>
              </div>
              <h3 className="text-sm font-bold text-foreground">{item.question}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">{item.answer}</p>
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border">
                <Button size="sm" variant="ghost" onClick={() => openEdit(item)} className="text-xs h-8">
                  <Pencil className="w-3.5 h-3.5 mr-1" /> এডিট
                </Button>
                <Button size="sm" variant="ghost" onClick={() => toggleActive(item)} className="text-xs h-8">
                  {item.isActive ? "বন্ধ করুন" : "চালু করুন"}
                </Button>
                <button
                  type="button"
                  onClick={() => remove(item)}
                  className="ml-auto text-rose-600 hover:text-rose-500 text-xs flex items-center gap-1"
                >
                  <Trash2 className="h-3.5 w-3.5" /> মুছুন
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-lg">
          <form onSubmit={submit} className="space-y-4">
            <DialogHeader>
              <DialogTitle className="text-base font-bold">{editing ? "প্রশ্ন এডিট করুন" : "নতুন প্রশ্ন যোগ করুন"}</DialogTitle>
            </DialogHeader>
            <label className="block">
              <span className="block text-sm font-semibold mb-1">প্রশ্ন *</span>
              <input required className={inputCls} value={question} onChange={(e) => setQuestion(e.target.value)} />
            </label>
            <label className="block">
              <span className="block text-sm font-semibold mb-1">উত্তর *</span>
              <textarea required rows={5} className={inputCls} value={answer} onChange={(e) => setAnswer(e.target.value)} />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="block text-sm font-semibold mb-1">ক্রম (ছোট সংখ্যা আগে দেখাবে)</span>
                <input type="number" min="0" className={inputCls} value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} />
              </label>
              <label className="flex items-center gap-2 mt-6 text-sm font-semibold">
                <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="w-4 h-4" />
                ওয়েবসাইটে দেখাবে
              </label>
            </div>
            <DialogFooter className="gap-2 pt-2 border-t border-border">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsModalOpen(false)}>
                বাতিল
              </Button>
              <Button type="submit" size="sm" disabled={saving}>
                {saving && <Loader2 className="w-4 h-4 mr-1 animate-spin" />} সেভ করুন
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
