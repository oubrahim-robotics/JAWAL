"use client";

import { useRef, useState } from "react";
import { ImageUp, Loader2 } from "lucide-react";

export default function PhotoUploadField({
  label,
  hint,
  value,
  onChange,
  required,
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (url: string) => void;
  required?: boolean;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/uploads/photo", { method: "POST", body: formData });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error ?? "Upload failed.");
      onChange(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <label className="flex flex-col gap-1 text-sm">
      {label}
      {required && <span className="text-brick"> *</span>}
      <div className="flex items-center gap-3">
        {value ? (
          <span className="h-14 w-14 shrink-0 overflow-hidden rounded-full border border-border bg-cover bg-center" style={{ backgroundImage: `url(${value})` }} />
        ) : (
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-dashed border-border text-muted">
            <ImageUp size={20} />
          </span>
        )}
        <div className="flex flex-1 flex-col gap-1.5">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="flex items-center justify-center gap-2 border border-border bg-surface-raised px-3 py-2 text-sm hover:border-cobalt disabled:opacity-50"
          >
            {uploading ? <Loader2 size={15} className="animate-spin" /> : <ImageUp size={15} />}
            {uploading ? "Uploading…" : value ? "Change photo" : "Upload photo"}
          </button>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
        </div>
      </div>
      {error && <span className="text-xs text-brick">{error}</span>}
      {!error && hint && <span className="text-xs text-muted">{hint}</span>}
    </label>
  );
}
