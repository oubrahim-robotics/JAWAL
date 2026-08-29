"use client";

import { useState } from "react";
import { updateStayStatus } from "@/lib/stayApi";
import { AdminStayDTO } from "@/lib/types";
import { useLocale } from "./LocaleProvider";
import PanoramaViewer from "./PanoramaViewer";
import { Ban, Calendar, Check, CircleUserRound, ExternalLink, Eye, MapPin, Trash2, UsersRound, X } from "lucide-react";

const BOOKING_STATUS_STYLE: Record<string, string> = {
  PAID: "bg-green-100 text-green-800",
  PENDING_PAYMENT: "bg-amber-100 text-amber-800",
  CANCELLED: "bg-red-100 text-red-800",
};

const STATUS_LABEL_KEY = {
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
} as const;

export default function AdminStayList({ initialStays }: { initialStays: AdminStayDTO[] }) {
  const { dict: t } = useLocale();
  const [stays, setStays] = useState(initialStays);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [selected, setSelected] = useState<AdminStayDTO | null>(null);

  async function handleStatus(id: string, status: "APPROVED" | "REJECTED") {
    setBusyId(id);
    try {
      const updated = await updateStayStatus(id, status);
      setStays((prev) => prev.map((s) => (s.id === id ? { ...s, status: updated.status } : s)));
    } finally {
      setBusyId(null);
    }
  }
  async function remove(stay: AdminStayDTO) { if (!window.confirm(`Delete ${stay.title} permanently?`)) return; const res = await fetch(`/api/admin/stays/${stay.id}`, { method: "DELETE" }); if (res.ok) { setStays(prev => prev.filter(item => item.id !== stay.id)); setSelected(null); } }

  if (stays.length === 0) {
    return <p className="text-sm text-muted">{t.admin.noPending}</p>;
  }

  return (
    <div className="panel-raised w-full overflow-hidden">
      <div className="hidden grid-cols-[1.35fr_.85fr_.65fr_auto] gap-5 border-b border-border bg-background/70 px-6 py-3 text-xs uppercase tracking-wider text-muted md:grid"><span>Property</span><span>Host</span><span>Status</span><span>Actions</span></div>
      {stays.map((stay) => (
        <div key={stay.id} className="grid gap-4 border-b border-border p-5 last:border-0 md:grid-cols-[1.35fr_.85fr_.65fr_auto] md:items-center md:px-6">
          <div><p className="font-medium">{stay.title}</p><p className="mt-1 flex items-center gap-1 text-xs text-muted"><MapPin size={13}/>{stay.area}</p><p className="mt-1 line-clamp-1 text-xs text-muted">{stay.description}</p><p className="mt-2 text-sm font-medium text-saffron">{stay.pricePerNight} {stay.currency} {t.staysPage.perNight}</p></div>
          <div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-background text-cobalt"><CircleUserRound size={17}/></span><div className="min-w-0"><p className="text-sm">{stay.host.displayName}</p><p className="truncate text-xs text-muted">{stay.host.email}</p></div></div>
          <div><span className={`inline-flex rounded-full px-3 py-1 text-xs ${stay.status === "APPROVED" ? "bg-green-100 text-green-800" : stay.status === "REJECTED" ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-800"}`}>{t.admin[STATUS_LABEL_KEY[stay.status]]}</span><p className="mt-2 flex items-center gap-1 text-xs text-muted"><UsersRound size={13}/>{stay.capacity}</p></div>
          <div className="flex gap-2"><button onClick={() => setSelected(stay)} className="icon-action" aria-label="View stay"><Eye size={16}/></button>
          {stay.status === "PENDING" && (<>
              <button
                onClick={() => handleStatus(stay.id, "APPROVED")}
                disabled={busyId === stay.id}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-saffron text-white hover:bg-saffron-light disabled:opacity-50"
                aria-label={t.admin.approve}
              >
                <Check size={17}/>
              </button>
              <button
                onClick={() => handleStatus(stay.id, "REJECTED")}
                disabled={busyId === stay.id}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-brick text-brick hover:bg-brick hover:text-white disabled:opacity-50"
                aria-label={t.admin.reject}
              >
                <X size={17}/>
              </button>
          </>)}
          {stay.status === "APPROVED" && <button onClick={() => handleStatus(stay.id, "REJECTED")} className="icon-action text-brick" aria-label="Ban stay"><Ban size={16}/></button>}
          <button onClick={() => remove(stay)} className="icon-action text-brick" aria-label="Delete stay"><Trash2 size={16}/></button></div>
        </div>
      ))}
      {selected?.ownershipDocumentUrl && <a href={selected.ownershipDocumentUrl} target="_blank" rel="noreferrer" className="fixed bottom-8 left-1/2 z-[90] flex -translate-x-1/2 items-center gap-2 bg-cobalt px-5 py-3 text-sm font-medium text-white shadow-xl"><ExternalLink size={16}/>Open milkiya document</a>}
      {selected && <div className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-black/55 p-4" onMouseDown={e => { if (e.target === e.currentTarget) setSelected(null); }}><div className="my-8 w-full max-w-2xl bg-surface p-7 shadow-2xl"><div className="flex justify-between"><div><p className="eyebrow text-sm text-cobalt">Property submission</p><h2 className="font-display text-3xl">{selected.title}</h2></div><button onClick={() => setSelected(null)} className="icon-action"><X size={18}/></button></div>{selected.photoUrl && <div className="mt-5 h-56 w-full overflow-hidden rounded-lg bg-cover bg-center" style={{ backgroundImage: `url(${selected.photoUrl})` }}/>}<div className="mt-6 grid gap-5 sm:grid-cols-2"><div><p className="text-xs text-muted">Host</p><p>{selected.host.displayName}</p><p className="text-xs text-muted">{selected.host.email}</p></div><div><p className="text-xs text-muted">Location</p><p>{selected.area}</p><p className="text-xs text-muted">{selected.address || "No exact address"}</p></div><div className="sm:col-span-2"><p className="text-xs text-muted">Description</p><p className="mt-1 text-sm leading-relaxed">{selected.description}</p></div><div><p className="text-xs text-muted">Price</p><p>{selected.pricePerNight} {selected.currency} / night</p></div><div><p className="text-xs text-muted">Capacity</p><p>{selected.capacity} guests</p></div><div className="sm:col-span-2"><p className="text-xs text-muted">Amenities</p><p className="text-sm">{selected.amenities.join(", ") || "—"}</p></div></div>{selected.panoramaUrl && <div className="mt-6 border-t border-border pt-6"><PanoramaViewer src={selected.panoramaUrl} title={selected.title} compact/></div>}<div className="mt-6 border-t border-border pt-6"><p className="mb-3 flex items-center gap-1.5 text-xs text-muted"><Calendar size={13}/>Bookings ({selected.bookings.length})</p>{selected.bookings.length === 0 ? <p className="text-sm text-muted">No bookings yet.</p> : <div className="space-y-2">{selected.bookings.map(booking => <div key={booking.id} className="flex items-center justify-between gap-3 border border-border px-3 py-2 text-sm"><div className="min-w-0"><p className="truncate font-medium">{booking.user?.displayName ?? "Tourist"}</p><p className="text-xs text-muted">{new Date(booking.checkIn).toLocaleDateString()} → {new Date(booking.checkOut).toLocaleDateString()} · {booking.guests} guests</p></div><div className="flex shrink-0 items-center gap-2"><span className="text-sm font-medium">{booking.totalPrice} {booking.currency}</span><span className={`rounded-full px-2.5 py-1 text-[11px] ${BOOKING_STATUS_STYLE[booking.status]}`}>{booking.status.replace("_", " ")}</span></div></div>)}</div>}</div>{selected.status === "PENDING" &&<div className="mt-7 flex gap-3 border-t border-border pt-6"><button onClick={() => { handleStatus(selected.id, "APPROVED"); setSelected(null); }} className="flex items-center gap-2 bg-saffron px-5 py-3 text-sm text-white"><Check size={16}/>Approve</button><button onClick={() => { handleStatus(selected.id, "REJECTED"); setSelected(null); }} className="flex items-center gap-2 border border-brick px-5 py-3 text-sm text-brick"><X size={16}/>Reject</button></div>}</div></div>}
    </div>
  );
}
