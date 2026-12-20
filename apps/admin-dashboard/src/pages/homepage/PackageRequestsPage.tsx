import React, { useEffect, useState } from "react";
import { ClipboardList, Loader2, RefreshCw } from "lucide-react";
import { apiClient, formatTaka, type PackageRequestRecord } from "@repo/api-client";
import { Button, toast } from "@repo/ui";

const STATUS: Record<PackageRequestRecord["status"], { label: string; cls: string }> = {
  PENDING: { label: "নতুন / অপেক্ষমাণ", cls: "bg-amber-100 text-amber-800" },
  CONTACTED: { label: "যোগাযোগ হয়েছে", cls: "bg-blue-100 text-blue-800" },
  ACTIVATED: { label: "চালু করা হয়েছে", cls: "bg-emerald-100 text-emerald-800" },
  CANCELLED: { label: "বাতিল", cls: "bg-slate-200 text-slate-700" },
};

/** Packages chosen by new sellers in the homepage sign-up popup. */
export default function PackageRequestsPage() {
  const token = localStorage.getItem("admin_token") || "";
  const [items, setItems] = useState<PackageRequestRecord[]>([]);
  const [status, setStatus] = useState<string>("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = async (p = page, s = status) => {
    setLoading(true);
    try {
      const res = await apiClient.cms.listPackageRequests({ status: s || undefined, page: p }, token);
      setItems(res.items);
      setTotalPages(res.totalPages || 1);
      setTotal(res.total);
    } catch (err: any) {
      toast.error(err?.message || "তালিকা লোড করা যায়নি");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(page, status);
  }, [page, status]); // eslint-disable-line react-hooks/exhaustive-deps

  const changeStatus = async (item: PackageRequestRecord, next: string) => {
    try {
      const updated = await apiClient.cms.updatePackageRequest(item.id, { status: next }, token);
      setItems((list) => list.map((x) => (x.id === item.id ? updated : x)));
      toast.success("স্ট্যাটাস আপডেট হয়েছে");
    } catch (err: any) {
      toast.error(err?.message || "আপডেট করা যায়নি");
    }
  };

  const saveNote = async (item: PackageRequestRecord, note: string) => {
    if ((item.note || "") === note) return;
    try {
      const updated = await apiClient.cms.updatePackageRequest(item.id, { note }, token);
      setItems((list) => list.map((x) => (x.id === item.id ? updated : x)));
      toast.success("নোট সেভ হয়েছে");
    } catch (err: any) {
      toast.error(err?.message || "নোট সেভ করা যায়নি");
    }
  };

  return (
    <div className="space-y-5 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
            <ClipboardList className="h-6 w-6 text-primary" /> প্যাকেজ রিকোয়েস্ট
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            হোমপেজের "অ্যাকাউন্ট খুলুন" পপআপ থেকে যারা অ্যাকাউন্ট খুলেছে ও যে প্যাকেজ বেছে নিয়েছে। পেইড প্যাকেজের জন্য তাদের সাথে
            যোগাযোগ করে পেমেন্ট নিন, তারপর স্ট্যাটাস বদলান।
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={status}
            onChange={(e) => {
              setPage(1);
              setStatus(e.target.value);
            }}
            className="px-3 py-2 text-sm bg-background border border-border rounded-lg"
          >
            <option value="">সব স্ট্যাটাস</option>
            {Object.entries(STATUS).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>
          <Button size="sm" variant="outline" onClick={() => load()} aria-label="রিফ্রেশ">
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>

      {loading && items.length === 0 ? (
        <div className="flex items-center gap-2 text-muted-foreground py-10 justify-center">
          <Loader2 className="w-5 h-5 animate-spin" /> লোড হচ্ছে...
        </div>
      ) : items.length === 0 ? (
        <div className="p-8 rounded-xl border border-dashed border-border text-center text-sm text-muted-foreground">
          কোনো রিকোয়েস্ট নেই।
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left">
              <tr>
                <th className="px-4 py-3 font-semibold">সময়</th>
                <th className="px-4 py-3 font-semibold">নাম ও যোগাযোগ</th>
                <th className="px-4 py-3 font-semibold">শপ</th>
                <th className="px-4 py-3 font-semibold">প্যাকেজ</th>
                <th className="px-4 py-3 font-semibold">স্ট্যাটাস</th>
                <th className="px-4 py-3 font-semibold min-w-[200px]">নোট</th>
              </tr>
            </thead>
            <tbody>
              {items.map((r) => (
                <tr key={r.id} className="border-t border-border align-top">
                  <td className="px-4 py-3 whitespace-nowrap text-xs text-muted-foreground">
                    {new Date(r.createdAt).toLocaleString("bn-BD")}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold">{r.user?.fullName}</p>
                    {r.user?.phone && (
                      <a href={`tel:${r.user.phone}`} className="block text-xs text-primary">
                        {r.user.phone}
                      </a>
                    )}
                    <p className="text-xs text-muted-foreground break-all">{r.user?.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p>{r.shopName || "—"}</p>
                    {r.shopSlug && <p className="text-xs font-mono text-muted-foreground">{r.shopSlug}</p>}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold">{r.packageName}</p>
                    <p className="text-xs text-muted-foreground">{formatTaka(Number(r.price))}</p>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={r.status}
                      onChange={(e) => changeStatus(r, e.target.value)}
                      className={`px-2 py-1.5 rounded-lg text-xs font-semibold border-0 ${STATUS[r.status]?.cls || ""}`}
                    >
                      {Object.entries(STATUS).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <textarea
                      defaultValue={r.note || ""}
                      rows={2}
                      placeholder="নোট লিখুন..."
                      onBlur={(e) => saveNote(r, e.target.value)}
                      className="w-full px-2 py-1.5 text-xs bg-background border border-border rounded-lg"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">মোট {total}টি</span>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              আগের
            </Button>
            <span className="px-2 py-1.5">
              {page} / {totalPages}
            </span>
            <Button size="sm" variant="outline" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
              পরের
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
