import React, { useEffect, useState } from "react";
import { Eye, EyeOff, KeyRound, Loader2, Pencil, Plus, Trash2, UserCog } from "lucide-react";
import { apiClient, type ResellerAccount } from "@repo/api-client";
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

const inputCls =
  "w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30";

const USERNAME_RE = /^[a-z0-9][a-z0-9._-]{1,30}[a-z0-9]$/;

/**
 * Admin page: create reseller logins (username + password).
 * A reseller can sign in to this dashboard and can ONLY upload products.
 */
export default function ResellersPage() {
  const token = localStorage.getItem("admin_token") || "";
  const [items, setItems] = useState<ResellerAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<{ mode: "create" | "edit"; item?: ResellerAccount } | null>(null);
  const [saving, setSaving] = useState(false);

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [showPass, setShowPass] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setItems(await apiClient.resellers.list(token));
    } catch (err: any) {
      toast.error(err?.message || "রিসেলার তালিকা লোড করা যায়নি");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const openCreate = () => {
    setFullName("");
    setUsername("");
    setPassword("");
    setPhone("");
    setShowPass(false);
    setModal({ mode: "create" });
  };

  const openEdit = (item: ResellerAccount) => {
    setFullName(item.fullName);
    setUsername(item.username || "");
    setPassword("");
    setPhone(item.phone || "");
    setShowPass(false);
    setModal({ mode: "edit", item });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const uname = username.trim().toLowerCase();
    if (!USERNAME_RE.test(uname)) {
      toast.error("ইউজারনেম ৩-৩২ অক্ষরের হতে হবে — ইংরেজি ছোট হাতের অক্ষর, সংখ্যা, ডট, ড্যাশ বা আন্ডারস্কোর");
      return;
    }
    if (modal?.mode === "create" && password.length < 8) {
      toast.error("পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে");
      return;
    }
    if (modal?.mode === "edit" && password && password.length < 8) {
      toast.error("নতুন পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে");
      return;
    }
    setSaving(true);
    try {
      if (modal?.mode === "create") {
        await apiClient.resellers.create(
          { fullName: fullName.trim(), username: uname, password, phone: phone.trim() || undefined },
          token,
        );
        toast.success(`রিসেলার তৈরি হয়েছে। ইউজারনেম: ${uname}`);
      } else if (modal?.item) {
        await apiClient.resellers.update(
          modal.item.id,
          {
            fullName: fullName.trim(),
            username: uname,
            phone: phone.trim(),
            ...(password ? { password } : {}),
          },
          token,
        );
        toast.success(password ? "আপডেট হয়েছে, নতুন পাসওয়ার্ড সেট হয়েছে" : "আপডেট হয়েছে");
      }
      setModal(null);
      load();
    } catch (err: any) {
      toast.error(err?.message || "সেভ করা যায়নি");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (item: ResellerAccount) => {
    try {
      await apiClient.resellers.update(item.id, { isActive: !item.isActive }, token);
      setItems((list) => list.map((x) => (x.id === item.id ? { ...x, isActive: !x.isActive } : x)));
      toast.success(item.isActive ? "অ্যাকাউন্ট বন্ধ করা হয়েছে" : "অ্যাকাউন্ট চালু করা হয়েছে");
    } catch (err: any) {
      toast.error(err?.message || "পরিবর্তন করা যায়নি");
    }
  };

  const remove = async (item: ResellerAccount) => {
    if (
      !window.confirm(
        `"${item.fullName}" রিসেলার অ্যাকাউন্টটি স্থায়ীভাবে মুছে ফেলতে চান? (তার আপলোড করা প্রোডাক্টগুলো থেকে যাবে)`,
      )
    )
      return;
    try {
      await apiClient.resellers.remove(item.id, token);
      setItems((list) => list.filter((x) => x.id !== item.id));
      toast.success("মুছে ফেলা হয়েছে");
    } catch (err: any) {
      toast.error(err?.message || "মুছে ফেলা যায়নি");
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
            <UserCog className="h-6 w-6 text-primary" /> রিসেলার অ্যাকাউন্ট
          </h1>
          <p className="text-xs text-muted-foreground mt-1 max-w-2xl">
            এখান থেকে রিসেলারের ইউজারনেম ও পাসওয়ার্ড তৈরি করুন। রিসেলার এই ড্যাশবোর্ডে ইউজারনেম দিয়ে লগিন করে শুধু প্রোডাক্ট
            আপলোড করতে পারবে — অন্য কোনো পেজ বা তথ্য দেখতে পারবে না।
          </p>
        </div>
        <Button size="sm" onClick={openCreate} className="text-sm flex items-center gap-1.5">
          <Plus className="h-4 w-4" /> নতুন রিসেলার
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-muted-foreground py-10 justify-center">
          <Loader2 className="w-5 h-5 animate-spin" /> লোড হচ্ছে...
        </div>
      ) : items.length === 0 ? (
        <div className="p-8 rounded-xl border border-dashed border-border text-center text-sm text-muted-foreground">
          এখনো কোনো রিসেলার অ্যাকাউন্ট নেই। "নতুন রিসেলার" বাটনে চাপ দিয়ে তৈরি করুন।
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left">
              <tr>
                <th className="px-4 py-3 font-semibold">নাম</th>
                <th className="px-4 py-3 font-semibold">ইউজারনেম</th>
                <th className="px-4 py-3 font-semibold">ফোন</th>
                <th className="px-4 py-3 font-semibold">আপলোড</th>
                <th className="px-4 py-3 font-semibold">অবস্থা</th>
                <th className="px-4 py-3 font-semibold text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody>
              {items.map((r) => (
                <tr key={r.id} className="border-t border-border">
                  <td className="px-4 py-3 font-semibold">{r.fullName}</td>
                  <td className="px-4 py-3 font-mono">{r.username}</td>
                  <td className="px-4 py-3">{r.phone || "—"}</td>
                  <td className="px-4 py-3">{r.uploadedCount}টি প্রোডাক্ট</td>
                  <td className="px-4 py-3">
                    <Badge variant={r.isActive ? "default" : "secondary"}>{r.isActive ? "চালু" : "বন্ধ"}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1 whitespace-nowrap">
                      <Button size="sm" variant="ghost" className="h-8 text-xs" onClick={() => openEdit(r)}>
                        <Pencil className="w-3.5 h-3.5 mr-1" /> এডিট / পাসওয়ার্ড
                      </Button>
                      <Button size="sm" variant="ghost" className="h-8 text-xs" onClick={() => toggleActive(r)}>
                        {r.isActive ? "বন্ধ করুন" : "চালু করুন"}
                      </Button>
                      <button
                        type="button"
                        onClick={() => remove(r)}
                        aria-label="মুছুন"
                        className="w-8 h-8 rounded-lg hover:bg-rose-50 text-rose-600 flex items-center justify-center"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={modal !== null} onOpenChange={(o) => !o && setModal(null)}>
        <DialogContent className="max-w-md">
          <form onSubmit={submit} className="space-y-4">
            <DialogHeader>
              <DialogTitle className="text-base font-bold">
                {modal?.mode === "create" ? "নতুন রিসেলার অ্যাকাউন্ট" : "রিসেলার এডিট করুন"}
              </DialogTitle>
            </DialogHeader>
            <label className="block">
              <span className="block text-sm font-semibold mb-1">নাম *</span>
              <input required className={inputCls} value={fullName} onChange={(e) => setFullName(e.target.value)} />
            </label>
            <label className="block">
              <span className="block text-sm font-semibold mb-1">ইউজারনেম (লগিনের জন্য) *</span>
              <input
                required
                className={`${inputCls} font-mono`}
                value={username}
                autoCapitalize="none"
                spellCheck={false}
                onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s+/g, ""))}
                placeholder="যেমন: rahim01"
              />
              <span className="block text-xs text-muted-foreground mt-1">
                ইংরেজি ছোট হাতের অক্ষর, সংখ্যা, ডট (.), ড্যাশ (-) বা আন্ডারস্কোর (_), ৩-৩২ অক্ষর
              </span>
            </label>
            <label className="block">
              <span className="block text-sm font-semibold mb-1 flex items-center gap-1">
                <KeyRound className="w-3.5 h-3.5" />
                {modal?.mode === "create" ? "পাসওয়ার্ড *" : "নতুন পাসওয়ার্ড (পরিবর্তন করতে চাইলে)"}
              </span>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  required={modal?.mode === "create"}
                  className={`${inputCls} pr-10`}
                  value={password}
                  autoComplete="new-password"
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="কমপক্ষে ৮ অক্ষর"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center text-muted-foreground"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {modal?.mode === "edit" && (
                <span className="block text-xs text-muted-foreground mt-1">
                  খালি রাখলে আগের পাসওয়ার্ডই থাকবে। নতুন পাসওয়ার্ড দিলে রিসেলার সব জায়গা থেকে লগআউট হয়ে যাবে।
                </span>
              )}
            </label>
            <label className="block">
              <span className="block text-sm font-semibold mb-1">ফোন (ঐচ্ছিক)</span>
              <input className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} />
            </label>
            <DialogFooter className="gap-2 pt-2 border-t border-border">
              <Button type="button" variant="outline" size="sm" onClick={() => setModal(null)}>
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
