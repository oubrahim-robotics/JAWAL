"use client";

import { useState } from "react";
import { updateGuideStatus } from "@/lib/guideApi";
import { AdminGuideDTO } from "@/lib/types";
import { useLocale } from "./LocaleProvider";

const STATUS_LABEL_KEY = {
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
} as const;

export default function AdminGuideList({ initialGuides }: { initialGuides: AdminGuideDTO[] }) {
  const { dict: t } = useLocale();
  const [guides, setGuides] = useState(initialGuides);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function handleStatus(id: string, status: "APPROVED" | "REJECTED") {
    setBusyId(id);
    try {
      const updated = await updateGuideStatus(id, status);
      setGuides((prev) => prev.map((g) => (g.id === id ? { ...g, status: updated.status } : g)));
    } finally {
      setBusyId(null);
    }
  }

  if (guides.length === 0) {
    return <p className="text-sm text-muted">{t.admin.noPending}</p>;
  }

  return (
    <div className="w-full max-w-2xl flex flex-col gap-4">
      {guides.map((guide) => (
        <div key={guide.id} className="border border-border-strong bg-surface p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-display text-lg">{guide.displayName}</p>
              <p className="text-xs text-muted">
                {guide.email} · {guide.area}
              </p>
            </div>
            <span className="text-xs uppercase tracking-wide text-muted">
              {t.admin[STATUS_LABEL_KEY[guide.status]]}
            </span>
          </div>
          <p className="text-sm text-foreground/90">{guide.bio}</p>
          {guide.status === "PENDING" && (
            <div className="flex gap-2">
              <button
                onClick={() => handleStatus(guide.id, "APPROVED")}
                disabled={busyId === guide.id}
                className="border border-cobalt text-cobalt px-4 py-1.5 text-sm font-medium hover:bg-cobalt hover:text-surface disabled:opacity-50 transition-colors"
              >
                {t.admin.approve}
              </button>
              <button
                onClick={() => handleStatus(guide.id, "REJECTED")}
                disabled={busyId === guide.id}
                className="border border-brick text-brick px-4 py-1.5 text-sm font-medium hover:bg-brick hover:text-surface disabled:opacity-50 transition-colors"
              >
                {t.admin.reject}
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
