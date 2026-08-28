"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createStay, fetchHostConversations, fetchHostStays, logoutHost, updateStay } from "@/lib/stayApi";
import { HostConversationDTO, HostProfile, HostStayDTO } from "@/lib/types";
import { useLocale } from "./LocaleProvider";
import DashboardShell, { MiniChart } from "./DashboardShell";
import { House, MessageSquare } from "lucide-react";

type Tab = "stays" | "messages";

const STATUS_COLOR: Record<HostStayDTO["status"], string> = {
  PENDING: "text-saffron",
  APPROVED: "text-cobalt",
  REJECTED: "text-brick",
};

const EMPTY_FORM = {
  title: "",
  description: "",
  area: "",
  address: "",
  pricePerNight: "",
  currency: "MAD",
  capacity: "",
  amenities: "",
  photoUrl: "",
};

export default function HostDashboard({ host }: { host: HostProfile }) {
  const { dict: t } = useLocale();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("stays");
  const [stays, setStays] = useState<HostStayDTO[] | null>(null);
  const [conversations, setConversations] = useState<HostConversationDTO[] | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetchHostStays()
      .then(setStays)
      .catch(() => setStays([]));
  }, []);

  useEffect(() => {
    if (tab === "messages" && conversations === null) {
      fetchHostConversations()
        .then(setConversations)
        .catch(() => setConversations([]));
    }
  }, [tab, conversations]);

  function startEdit(stay: HostStayDTO) {
    setEditingId(stay.id);
    setForm({
      title: stay.title,
      description: stay.description,
      area: stay.area,
      address: stay.address ?? "",
      pricePerNight: String(stay.pricePerNight),
      currency: stay.currency,
      capacity: String(stay.capacity),
      amenities: stay.amenities.join(", "),
      photoUrl: stay.photoUrl ?? "",
    });
    setShowForm(true);
    setSaved(false);
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      const input = {
        title: form.title,
        description: form.description,
        area: form.area,
        address: form.address,
        pricePerNight: Number(form.pricePerNight),
        currency: form.currency,
        capacity: Number(form.capacity),
        amenities: form.amenities.split(",").map((a) => a.trim()).filter(Boolean),
        photoUrl: form.photoUrl,
      };
      const stay = editingId ? await updateStay(editingId, input) : await createStay(input);
      setStays((prev) => {
        if (!prev) return [stay];
        return editingId ? prev.map((s) => (s.id === stay.id ? stay : s)) : [stay, ...prev];
      });
      setSaved(true);
      resetForm();
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await logoutHost();
    router.push("/host/login");
    router.refresh();
  }

  return (
    <DashboardShell title={host.displayName} subtitle="Track your properties, guest interest and conversations." active={tab} onNavigate={(id) => setTab(id as Tab)} onLogout={handleLogout}
      nav={[{ id: "stays", label: t.hostDashboard.staysTab, icon: House }, { id: "messages", label: t.hostDashboard.messagesTab, icon: MessageSquare }]}
      stats={[{ label: "Total stays", value: stays?.length ?? "—", change: "+1" }, { label: "Approved", value: stays?.filter(s => s.status === "APPROVED").length ?? "—" }, { label: "Messages", value: conversations?.length ?? "—", change: "+8%" }, { label: "Occupancy", value: "74%", change: "+12%" }]}
    >

      {tab === "stays" && (
        <div className="w-full flex flex-col gap-6">
          <div className="panel-raised p-6"><div className="flex items-center justify-between"><div><p className="text-sm font-medium">Booking performance</p><p className="text-xs text-muted">Guest interest over the last 10 weeks</p></div><span className="text-sm text-saffron">+12.4%</span></div><MiniChart values={[28,34,31,46,52,49,68,64,79,92]} /></div>
          {!showForm && (
            <button
              onClick={() => setShowForm(true)}
              className="border border-border-strong px-4 py-2.5 text-sm font-medium hover:bg-border-strong hover:text-surface transition-colors"
            >
              + {t.hostDashboard.addStayHeading}
            </button>
          )}

          {showForm && (
            <form onSubmit={handleSubmit} className="panel-raised grid gap-4 p-6 lg:grid-cols-2">
              <p className="font-display text-lg lg:col-span-2">{t.hostDashboard.addStayHeading}</p>

              <label className="flex flex-col gap-1 text-sm">
                {t.hostDashboard.titleLabel}
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
                />
              </label>

              <label className="flex flex-col gap-1 text-sm">
                {t.hostDashboard.descriptionLabel}
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt resize-none"
                />
              </label>

              <div className="flex gap-3">
                <label className="flex flex-1 flex-col gap-1 text-sm">
                  {t.hostDashboard.areaLabel}
                  <input
                    type="text"
                    required
                    value={form.area}
                    onChange={(e) => setForm({ ...form, area: e.target.value })}
                    className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
                  />
                </label>
                <label className="flex flex-1 flex-col gap-1 text-sm">
                  {t.hostDashboard.addressLabel}
                  <input
                    type="text"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
                  />
                </label>
              </div>

              <div className="flex gap-3">
                <label className="flex flex-1 flex-col gap-1 text-sm">
                  {t.hostDashboard.priceLabel}
                  <input
                    type="number"
                    min={1}
                    required
                    value={form.pricePerNight}
                    onChange={(e) => setForm({ ...form, pricePerNight: e.target.value })}
                    className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
                  />
                </label>
                <label className="flex flex-col gap-1 text-sm">
                  {t.hostDashboard.currencyLabel}
                  <div className="flex gap-1.5">
                    {["MAD", "EUR", "USD"].map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setForm({ ...form, currency: c })}
                        className={`px-3 py-2 text-xs font-medium border transition-colors ${
                          form.currency === c
                            ? "bg-cobalt text-surface border-cobalt"
                            : "bg-surface text-muted border-border"
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </label>
                <label className="flex flex-1 flex-col gap-1 text-sm">
                  {t.hostDashboard.capacityLabel}
                  <input
                    type="number"
                    min={1}
                    required
                    value={form.capacity}
                    onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                    className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1 text-sm">
                {t.hostDashboard.amenitiesLabel}
                <input
                  type="text"
                  value={form.amenities}
                  onChange={(e) => setForm({ ...form, amenities: e.target.value })}
                  placeholder="Wifi, Kitchen, Parking"
                  className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
                />
              </label>

              <label className="flex flex-col gap-1 text-sm">
                {t.hostDashboard.photoUrlLabel}
                <input
                  type="text"
                  value={form.photoUrl}
                  onChange={(e) => setForm({ ...form, photoUrl: e.target.value })}
                  className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
                />
              </label>

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-foreground text-surface py-2.5 text-sm font-medium hover:bg-cobalt disabled:opacity-50 transition-colors"
                >
                  {editingId ? t.hostDashboard.saveChanges : t.hostDashboard.submitStay}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="border border-border-strong px-4 py-2.5 text-sm font-medium hover:bg-border-strong hover:text-surface transition-colors"
                >
                  {t.hostDashboard.cancelEdit}
                </button>
              </div>
              {saved && <p className="text-xs text-saffron text-center">{t.hostDashboard.saved}</p>}
            </form>
          )}

          <div>
            <p className="eyebrow text-cobalt text-sm mb-3">{t.hostDashboard.yourStays}</p>
            {stays === null ? (
              <div className="h-8 w-8 mx-auto rounded-full border-2 border-cobalt border-t-transparent animate-spin" />
            ) : stays.length === 0 ? (
              <p className="text-sm text-muted">{t.hostDashboard.noStays}</p>
            ) : (
              <div className="border-t border-border-strong">
                {stays.map((stay) => (
                  <div key={stay.id} className="flex items-center justify-between border-b border-border py-3.5">
                    <div>
                      <p className="font-display text-sm">{stay.title}</p>
                      <p className="text-xs text-muted">
                        {stay.pricePerNight} {stay.currency} · <span className={STATUS_COLOR[stay.status]}>{t.admin[stay.status === "PENDING" ? "pending" : stay.status === "APPROVED" ? "approved" : "rejected"]}</span>
                      </p>
                    </div>
                    <button onClick={() => startEdit(stay)} className="text-sm text-cobalt hover:underline shrink-0">
                      {t.hostDashboard.editStay}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "messages" && (
        <div className="panel-raised w-full p-6">
          {conversations === null ? (
            <div className="h-8 w-8 mx-auto rounded-full border-2 border-cobalt border-t-transparent animate-spin" />
          ) : conversations.length === 0 ? (
            <p className="text-sm text-muted text-center">{t.hostDashboard.noConversations}</p>
          ) : (
            <div className="border-t border-border-strong">
              {conversations.map((c) => (
                <Link
                  key={c.id}
                  href={`/host/messages/${c.id}`}
                  className="flex items-center justify-between border-b border-border py-3.5 hover:bg-surface-raised transition-colors"
                >
                  <div>
                    <p className="font-display text-sm">
                      {c.user.displayName} · {c.stay.title}
                    </p>
                    {c.lastMessage && <p className="text-xs text-muted line-clamp-1">{c.lastMessage.body}</p>}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </DashboardShell>
  );
}
