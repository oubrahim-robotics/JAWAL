"use client";

import { useState } from "react";
import { updateStayStatus } from "@/lib/stayApi";
import { AdminStayDTO } from "@/lib/types";
import { useLocale } from "./LocaleProvider";

const STATUS_LABEL_KEY = {
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
} as const;

export default function AdminStayList({ initialStays }: { initialStays: AdminStayDTO[] }) {
  const { dict: t } = useLocale();
  const [stays, setStays] = useState(initialStays);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function handleStatus(id: string, status: "APPROVED" | "REJECTED") {
    setBusyId(id);
    try {
      const updated = await updateStayStatus(id, status);
      setStays((prev) => prev.map((s) => (s.id === id ? { ...s, status: updated.status } : s)));
    } finally {
      setBusyId(null);
    }
  }

  if (stays.length === 0) {
    return <p className="text-sm text-muted">{t.admin.noPending}</p>;
  }

  return (
    <div className="w-full max-w-2xl flex flex-col gap-4">
      {stays.map((stay) => (
        <div key={stay.id} className="border border-border-strong bg-surface p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-display text-lg">{stay.title}</p>
              <p className="text-xs text-muted">
                {stay.host.displayName} ({stay.host.email}) · {stay.area}
              </p>
            </div>
            <span className="text-xs uppercase tracking-wide text-muted">
              {t.admin[STATUS_LABEL_KEY[stay.status]]}
            </span>
          </div>
          <p className="text-sm text-foreground/90">{stay.description}</p>
          <p className="text-sm text-saffron">
            {stay.pricePerNight} {stay.currency} {t.staysPage.perNight}
          </p>
          {stay.status === "PENDING" && (
            <div className="flex gap-2">
              <button
                onClick={() => handleStatus(stay.id, "APPROVED")}
                disabled={busyId === stay.id}
                className="border border-cobalt text-cobalt px-4 py-1.5 text-sm font-medium hover:bg-cobalt hover:text-surface disabled:opacity-50 transition-colors"
              >
                {t.admin.approve}
              </button>
              <button
                onClick={() => handleStatus(stay.id, "REJECTED")}
                disabled={busyId === stay.id}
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
