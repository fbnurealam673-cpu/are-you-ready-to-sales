import React, { useRef, useState } from "react";
import { ArrowDown, ArrowUp, ImagePlus, Loader2, Plus, Trash2 } from "lucide-react";
import { apiClient } from "@repo/api-client";
import { toast } from "@repo/ui";

const inputCls =
  "w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary";

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="block text-sm font-semibold text-foreground mb-1">{label}</span>
      {children}
      {hint && <span className="block text-xs text-muted-foreground mt-1">{hint}</span>}
    </label>
  );
}

export function TextField({
  label,
  value,
  onChange,
  hint,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  placeholder?: string;
  type?: string;
}) {
  return (
    <Field label={label} hint={hint}>
      <input type={type} className={inputCls} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

export function NumberField({
  label,
  value,
  onChange,
  hint,
  min = 0,
  max,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  hint?: string;
  min?: number;
  max?: number;
}) {
  return (
    <Field label={label} hint={hint}>
      <input
        type="number"
        className={inputCls}
        value={Number.isFinite(value) ? value : 0}
        min={min}
        max={max}
        onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))}
      />
    </Field>
  );
}

export function TextAreaField({
  label,
  value,
  onChange,
  hint,
  rows = 3,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  rows?: number;
  placeholder?: string;
}) {
  return (
    <Field label={label} hint={hint}>
      <textarea rows={rows} className={inputCls} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

export function ToggleField({
  label,
  checked,
  onChange,
  hint,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  hint?: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 p-3 rounded-lg border border-border bg-muted/30">
      <div>
        <p className="text-sm font-semibold text-foreground">{label}</p>
        {hint && <p className="text-xs text-muted-foreground mt-0.5">{hint}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative shrink-0 w-11 h-6 rounded-full transition-colors ${checked ? "bg-primary" : "bg-slate-300"}`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-5" : ""
          }`}
        />
      </button>
    </div>
  );
}

/** URL box + upload button (uploads to the platform media storage). */
export function ImageField({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const upload = async (file: File) => {
    const token = localStorage.getItem("admin_token") || "";
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("শুধু JPG, PNG বা WEBP ছবি দেওয়া যাবে");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("ছবির সাইজ ৫ MB এর কম হতে হবে");
      return;
    }
    setUploading(true);
    try {
      const presigned = await apiClient.storage.getPresignedUrl(
        { fileName: file.name, contentType: file.type, fileSize: file.size },
        token,
      );
      await apiClient.storage.uploadFile(presigned.uploadUrl, file, file.type);
      onChange(presigned.publicUrl);
      toast.success("ছবি আপলোড হয়েছে");
    } catch (err: any) {
      toast.error(err?.message || "ছবি আপলোড করা যায়নি। লিংক দিয়েও ছবি দিতে পারেন।");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <Field label={label} hint={hint ?? "ছবির লিংক দিন অথবা আপলোড করুন (JPG/PNG/WEBP, সর্বোচ্চ ৫ MB)"}>
      <div className="flex gap-2 items-start">
        <div className="w-14 h-14 shrink-0 rounded-lg border border-border bg-muted overflow-hidden flex items-center justify-center">
          {value ? (
            <img src={value} alt="" className="w-full h-full object-cover" />
          ) : (
            <ImagePlus className="w-5 h-5 text-muted-foreground" />
          )}
        </div>
        <div className="flex-1 min-w-0 space-y-1.5">
          <input className={inputCls} value={value} placeholder="https://..." onChange={(e) => onChange(e.target.value)} />
          <div className="flex gap-2">
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs font-semibold hover:bg-muted disabled:opacity-50"
            >
              {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ImagePlus className="w-3.5 h-3.5" />}
              ছবি আপলোড
            </button>
            {value && (
              <button
                type="button"
                onClick={() => onChange("")}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50"
              >
                মুছুন
              </button>
            )}
          </div>
        </div>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) upload(f);
        }}
      />
    </Field>
  );
}

function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list;
  const copy = [...list];
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}

function RowControls({
  index,
  total,
  onMove,
  onRemove,
}: {
  index: number;
  total: number;
  onMove: (to: number) => void;
  onRemove: () => void;
}) {
  return (
    <div className="flex items-center gap-1 shrink-0">
      <button
        type="button"
        title="উপরে নিন"
        aria-label="উপরে নিন"
        disabled={index === 0}
        onClick={() => onMove(index - 1)}
        className="w-8 h-8 rounded-lg hover:bg-muted flex items-center justify-center disabled:opacity-30"
      >
        <ArrowUp className="w-4 h-4" />
      </button>
      <button
        type="button"
        title="নিচে নিন"
        aria-label="নিচে নিন"
        disabled={index === total - 1}
        onClick={() => onMove(index + 1)}
        className="w-8 h-8 rounded-lg hover:bg-muted flex items-center justify-center disabled:opacity-30"
      >
        <ArrowDown className="w-4 h-4" />
      </button>
      <button
        type="button"
        title="মুছে ফেলুন"
        aria-label="মুছে ফেলুন"
        onClick={onRemove}
        className="w-8 h-8 rounded-lg hover:bg-rose-50 text-rose-600 flex items-center justify-center"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}

/** Editable list of plain text lines. */
export function StringListField({
  label,
  items,
  onChange,
  hint,
  addLabel = "নতুন লাইন যোগ করুন",
  placeholder,
}: {
  label: string;
  items: string[];
  onChange: (v: string[]) => void;
  hint?: string;
  addLabel?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <p className="text-sm font-semibold text-foreground mb-1">{label}</p>
      {hint && <p className="text-xs text-muted-foreground mb-2">{hint}</p>}
      <div className="space-y-2">
        {items.map((item, i) => (
          <div key={i} className="flex gap-2 items-center">
            <input
              className={inputCls}
              value={item}
              placeholder={placeholder}
              onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))}
            />
            <RowControls
              index={i}
              total={items.length}
              onMove={(to) => onChange(moveItem(items, i, to))}
              onRemove={() => onChange(items.filter((_, j) => j !== i))}
            />
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => onChange([...items, ""])}
        className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-dashed border-primary/50 text-primary text-xs font-semibold hover:bg-primary/5"
      >
        <Plus className="w-3.5 h-3.5" /> {addLabel}
      </button>
    </div>
  );
}

/** Editable list of objects; each row renders its own fields. */
export function ObjectListField<T>({
  label,
  items,
  onChange,
  makeNew,
  renderItem,
  itemTitle,
  hint,
  addLabel = "নতুন যোগ করুন",
  maxItems,
}: {
  label: string;
  items: T[];
  onChange: (v: T[]) => void;
  makeNew: () => T;
  renderItem: (item: T, update: (patch: Partial<T>) => void, index: number) => React.ReactNode;
  itemTitle: (item: T, index: number) => string;
  hint?: string;
  addLabel?: string;
  maxItems?: number;
}) {
  const canAdd = maxItems === undefined || items.length < maxItems;
  return (
    <div>
      <p className="text-sm font-semibold text-foreground mb-1">{label}</p>
      {hint && <p className="text-xs text-muted-foreground mb-2">{hint}</p>}
      <div className="space-y-3">
        {items.map((item, i) => (
          <div key={i} className="rounded-xl border border-border bg-card p-3 sm:p-4">
            <div className="flex items-center justify-between gap-2 mb-3">
              <p className="text-sm font-bold text-foreground truncate">
                {i + 1}. {itemTitle(item, i) || "(খালি)"}
              </p>
              <RowControls
                index={i}
                total={items.length}
                onMove={(to) => onChange(moveItem(items, i, to))}
                onRemove={() => {
                  if (window.confirm("এটি মুছে ফেলতে চান?")) onChange(items.filter((_, j) => j !== i));
                }}
              />
            </div>
            <div className="space-y-3">
              {renderItem(item, (patch) => onChange(items.map((x, j) => (j === i ? { ...x, ...patch } : x))), i)}
            </div>
          </div>
        ))}
      </div>
      {canAdd && (
        <button
          type="button"
          onClick={() => onChange([...items, makeNew()])}
          className="mt-3 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-dashed border-primary/50 text-primary text-sm font-semibold hover:bg-primary/5"
        >
          <Plus className="w-4 h-4" /> {addLabel}
        </button>
      )}
    </div>
  );
}

export function SectionCard({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4 sm:p-5 space-y-4">
      <div>
        <h3 className="text-base font-bold text-foreground">{title}</h3>
        {desc && <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>}
      </div>
      {children}
    </div>
  );
}
