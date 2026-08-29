"use client";

import { Copy, QrCode as QrCodeIcon, Trash2 } from "lucide-react";
import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { QrCodeDTO, QrTargetType } from "@/lib/types";

interface TargetOption {
  id: string;
  displayName: string;
}

const TARGET_TYPES: { value: QrTargetType; label: string }[] = [
  { value: "LANDMARK", label: "Landmark (scan result)" },
  { value: "GUIDE", label: "Guide profile" },
  { value: "STAY", label: "Stay listing" },
];

function QrThumbnail({ url }: { url: string }) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(url, { width: 160, margin: 1 }).then((d) => {
      if (!cancelled) setDataUrl(d);
    });
    return () => {
      cancelled = true;
    };
  }, [url]);

  if (!dataUrl) return <div className="h-[92px] w-[92px] shrink-0 bg-background" />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={dataUrl} alt="QR code" className="h-[92px] w-[92px] shrink-0" />;
}

export default function QrCodeManager({
  initialCodes,
  guides,
  stays,
  landmarks,
}: {
  initialCodes: QrCodeDTO[];
  guides: TargetOption[];
  stays: TargetOption[];
  landmarks: TargetOption[];
}) {
  const [codes, setCodes] = useState(initialCodes);
  const [targetType, setTargetType] = useState<QrTargetType>("LANDMARK");
  const [targetId, setTargetId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [origin, setOrigin] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const options = targetType === "LANDMARK" ? landmarks : targetType === "GUIDE" ? guides : stays;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const target = options.find((o) => o.id === targetId);
    if (!target) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/qr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetType, targetId: target.id, targetLabel: target.displayName }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to create QR code.");
      setCodes((prev) => [data.code, ...prev]);
      setTargetId("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    await fetch(`/api/admin/qr/${id}`, { method: "DELETE" });
    setCodes((prev) => prev.filter((c) => c.id !== id));
  }

  function handleCopy(id: string, url: string) {
    navigator.clipboard.writeText(url).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    });
  }

  return (
    <div className="flex flex-col gap-8">
      <form onSubmit={handleSubmit} className="panel-raised flex flex-wrap items-end gap-4 p-6">
        <label className="flex flex-col gap-1 text-sm">
          Type
          <select
            value={targetType}
            onChange={(e) => {
              setTargetType(e.target.value as QrTargetType);
              setTargetId("");
            }}
            className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
          >
            {TARGET_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-1 min-w-[240px] flex-col gap-1 text-sm">
          Target
          <select
            required
            value={targetId}
            onChange={(e) => setTargetId(e.target.value)}
            className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
          >
            <option value="" disabled>
              {options.length === 0 ? "Nothing available yet" : "Choose one"}
            </option>
            {options.map((o) => (
              <option key={o.id} value={o.id}>
                {o.displayName}
              </option>
            ))}
          </select>
        </label>

        <button
          type="submit"
          disabled={submitting || !targetId}
          className="flex items-center gap-2 bg-cobalt px-5 py-2.5 text-sm font-medium text-white hover:bg-cobalt-light disabled:opacity-50"
        >
          <QrCodeIcon size={16} />
          Generate
        </button>

        {error && <p className="w-full text-sm text-brick">{error}</p>}
      </form>

      {codes.length === 0 ? (
        <p className="text-sm text-muted">No QR codes yet.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {codes.map((c) => {
            const url = origin ? `${origin}/qr/${c.code}` : "";
            return (
              <div key={c.id} className="panel-raised flex gap-4 p-5">
                {url && <QrThumbnail url={url} />}
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <span className="w-fit rounded-full bg-background px-2.5 py-0.5 text-[11px] uppercase tracking-wide text-muted">
                    {c.targetType}
                  </span>
                  <p className="truncate font-medium">{c.targetLabel}</p>
                  <p className="text-xs text-muted">{c.scanCount} scans</p>
                  <div className="mt-auto flex items-center gap-3 pt-1">
                    <button
                      onClick={() => handleCopy(c.id, url)}
                      className="flex items-center gap-1 text-xs text-cobalt hover:underline"
                    >
                      <Copy size={13} />
                      {copiedId === c.id ? "Copied" : "Copy link"}
                    </button>
                    <button
                      onClick={() => handleDelete(c.id)}
                      className="flex items-center gap-1 text-xs text-brick hover:underline"
                    >
                      <Trash2 size={13} />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
