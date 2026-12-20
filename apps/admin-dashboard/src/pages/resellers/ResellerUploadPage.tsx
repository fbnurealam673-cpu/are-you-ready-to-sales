import React, { useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, PackagePlus, Trash2, Upload } from "lucide-react";
import { apiClient, type ResellerProduct } from "@repo/api-client";
import { Badge, Button, toast } from "@repo/ui";

const inputCls =
  "w-full px-3 py-2.5 text-sm bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30";

const MAX_IMAGES = 8;

/** The only page a reseller account can use: upload products and see own uploads. */
export default function ResellerUploadPage() {
  const token = localStorage.getItem("admin_token") || "";
  const [categories, setCategories] = useState<Array<{ id: string; name: string }>>([]);
  const [products, setProducts] = useState<ResellerProduct[]>([]);
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [description, setDescription] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    setLoading(true);
    try {
      const [cats, mine] = await Promise.all([
        apiClient.resellers.myCategories(token),
        apiClient.resellers.myProducts(token),
      ]);
      setCategories(cats);
      setProducts(mine);
    } catch (err: any) {
      toast.error(err?.message || "তথ্য লোড করা যায়নি");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const uploadFiles = async (files: FileList) => {
    const list = Array.from(files).slice(0, MAX_IMAGES - images.length);
    if (list.length === 0) {
      toast.error(`সর্বোচ্চ ${MAX_IMAGES}টি ছবি দেওয়া যাবে`);
      return;
    }
    setUploading(true);
    try {
      for (const file of list) {
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
          toast.error(`${file.name}: শুধু JPG, PNG বা WEBP ছবি দেওয়া যাবে`);
          continue;
        }
        if (file.size > 5 * 1024 * 1024) {
          toast.error(`${file.name}: ছবির সাইজ ৫ MB এর কম হতে হবে`);
          continue;
        }
        const presigned = await apiClient.storage.getPresignedUrl(
          { fileName: file.name, contentType: file.type, fileSize: file.size },
          token,
        );
        await apiClient.storage.uploadFile(presigned.uploadUrl, file, file.type);
        setImages((prev) => (prev.length < MAX_IMAGES ? [...prev, presigned.publicUrl] : prev));
      }
    } catch (err: any) {
      toast.error(err?.message || "ছবি আপলোড করা যায়নি");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const addImageUrl = () => {
    const url = imageUrl.trim();
    if (!/^https?:\/\/\S+$/i.test(url)) {
      toast.error("সঠিক ছবির লিংক দিন (https:// দিয়ে শুরু)");
      return;
    }
    if (images.length >= MAX_IMAGES) {
      toast.error(`সর্বোচ্চ ${MAX_IMAGES}টি ছবি দেওয়া যাবে`);
      return;
    }
    setImages((prev) => [...prev, url]);
    setImageUrl("");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const basePrice = Number(price);
    if (!title.trim()) return toast.error("প্রোডাক্টের নাম দিন");
    if (!categoryId) return toast.error("ক্যাটাগরি বেছে নিন");
    if (!Number.isFinite(basePrice) || basePrice <= 0) return toast.error("সঠিক দাম দিন");
    if (!description.trim()) return toast.error("প্রোডাক্টের বিবরণ দিন");
    if (images.length === 0) return toast.error("কমপক্ষে ১টি ছবি দিন");
    const stockQty = stock.trim() === "" ? 0 : Math.round(Number(stock));
    if (!Number.isFinite(stockQty) || stockQty < 0) return toast.error("সঠিক স্টক সংখ্যা দিন");

    setSaving(true);
    try {
      const created = await apiClient.resellers.uploadProduct(
        {
          title: title.trim(),
          categoryId,
          basePrice,
          stockQuantity: stockQty,
          masterDescription: description.trim(),
          masterImages: images,
        },
        token,
      );
      setProducts((list) => [created, ...list]);
      setTitle("");
      setPrice("");
      setStock("");
      setDescription("");
      setImages([]);
      toast.success("প্রোডাক্ট আপলোড হয়েছে!");
    } catch (err: any) {
      toast.error(err?.message || "প্রোডাক্ট আপলোড করা যায়নি");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
          <PackagePlus className="h-6 w-6 text-primary" /> প্রোডাক্ট আপলোড
        </h1>
        <p className="text-xs text-muted-foreground mt-1">নতুন প্রোডাক্টের তথ্য ও ছবি দিয়ে আপলোড করুন।</p>
      </div>

      <form onSubmit={submit} className="rounded-xl border border-border bg-card p-4 sm:p-6 space-y-4">
        <label className="block">
          <span className="block text-sm font-semibold mb-1">প্রোডাক্টের নাম *</span>
          <input className={inputCls} value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <div className="grid sm:grid-cols-3 gap-4">
          <label className="block">
            <span className="block text-sm font-semibold mb-1">ক্যাটাগরি *</span>
            <select className={inputCls} value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              <option value="">— বেছে নিন —</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="block text-sm font-semibold mb-1">দাম (টাকা) *</span>
            <input type="number" min="1" step="0.01" className={inputCls} value={price} onChange={(e) => setPrice(e.target.value)} />
          </label>
          <label className="block">
            <span className="block text-sm font-semibold mb-1">স্টক (পিস)</span>
            <input type="number" min="0" step="1" className={inputCls} value={stock} onChange={(e) => setStock(e.target.value)} />
          </label>
        </div>
        <label className="block">
          <span className="block text-sm font-semibold mb-1">বিবরণ *</span>
          <textarea rows={5} maxLength={5000} className={inputCls} value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>

        <div>
          <span className="block text-sm font-semibold mb-1">
            ছবি * <span className="font-normal text-muted-foreground">(সর্বোচ্চ {MAX_IMAGES}টি, JPG/PNG/WEBP, প্রতিটি ৫ MB এর কম)</span>
          </span>
          <div className="flex flex-wrap gap-2">
            {images.map((src, i) => (
              <div key={`${src}-${i}`} className="relative w-24 h-24 rounded-lg overflow-hidden border border-border bg-muted">
                <img src={src} alt="" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setImages((prev) => prev.filter((_, j) => j !== i))}
                  aria-label="ছবি মুছুন"
                  className="absolute top-1 right-1 w-7 h-7 rounded-full bg-white/90 text-rose-600 flex items-center justify-center shadow"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                {i === 0 && (
                  <span className="absolute bottom-0 inset-x-0 text-[10px] text-center bg-black/60 text-white py-0.5">প্রধান ছবি</span>
                )}
              </div>
            ))}
            {images.length < MAX_IMAGES && (
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
                className="w-24 h-24 rounded-lg border-2 border-dashed border-primary/40 text-primary flex flex-col items-center justify-center gap-1 text-xs font-semibold hover:bg-primary/5 disabled:opacity-50"
              >
                {uploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ImagePlus className="w-5 h-5" />}
                ছবি দিন
              </button>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => e.target.files && uploadFiles(e.target.files)}
          />
          <div className="mt-2 flex gap-2 max-w-xl">
            <input
              className={inputCls}
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="অথবা ছবির লিংক দিন: https://..."
            />
            <Button type="button" variant="outline" size="sm" onClick={addImageUrl} className="shrink-0">
              যোগ করুন
            </Button>
          </div>
        </div>

        <div className="pt-2">
          <Button type="submit" disabled={saving || uploading} className="w-full sm:w-auto">
            {saving ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Upload className="w-4 h-4 mr-1.5" />}
            প্রোডাক্ট আপলোড করুন
          </Button>
        </div>
      </form>

      <div>
        <h2 className="text-base font-bold text-foreground mb-3">আমার আপলোড করা প্রোডাক্ট</h2>
        {loading ? (
          <div className="flex items-center gap-2 text-muted-foreground py-6">
            <Loader2 className="w-4 h-4 animate-spin" /> লোড হচ্ছে...
          </div>
        ) : products.length === 0 ? (
          <p className="text-sm text-muted-foreground">এখনো কোনো প্রোডাক্ট আপলোড করেননি।</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {products.map((p) => (
              <div key={p.id} className="rounded-xl border border-border bg-card p-2.5">
                <div className="aspect-square rounded-lg bg-muted overflow-hidden mb-2">
                  {p.masterImages?.[0] && <img src={p.masterImages[0]} alt={p.title} className="w-full h-full object-cover" />}
                </div>
                <p className="text-sm font-semibold line-clamp-2">{p.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  ৳{Number(p.basePrice).toLocaleString("en-US")} · স্টক {p.stockQuantity}
                </p>
                <div className="mt-1.5 flex items-center justify-between gap-1">
                  <span className="text-[10px] font-mono text-muted-foreground truncate">{p.sku}</span>
                  <Badge variant={p.isActive ? "default" : "secondary"} className="text-[10px]">
                    {p.isActive ? "চালু" : "বন্ধ"}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
