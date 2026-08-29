"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Briefcase, MessageSquare } from "lucide-react";
import {
  createService,
  fetchProviderConversations,
  fetchProviderServices,
  logoutProvider,
  updateService,
} from "@/lib/providerApi";
import { ProviderConversationDTO, ProviderProfile, ProviderServiceDTO } from "@/lib/types";
import { useLocale } from "./LocaleProvider";
import DashboardShell from "./DashboardShell";

type Tab = "services" | "messages";

const STATUS_COLOR: Record<ProviderServiceDTO["status"], string> = {
  PENDING: "text-saffron",
  APPROVED: "text-cobalt",
  REJECTED: "text-brick",
};

const EMPTY_FORM = {
  title: "",
  description: "",
  category: "",
  area: "",
  price: "",
  priceUnit: "hour",
  currency: "MAD",
};

export default function ProviderDashboard({ provider }: { provider: ProviderProfile }) {
  const { dict: t } = useLocale();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("services");
  const [services, setServices] = useState<ProviderServiceDTO[] | null>(null);
  const [conversations, setConversations] = useState<ProviderConversationDTO[] | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetchProviderServices()
      .then(setServices)
      .catch(() => setServices([]));
  }, []);

  useEffect(() => {
    if (tab === "messages" && conversations === null) {
      fetchProviderConversations()
        .then(setConversations)
        .catch(() => setConversations([]));
    }
  }, [tab, conversations]);

  function startEdit(service: ProviderServiceDTO) {
    setEditingId(service.id);
    setForm({
      title: service.title,
      description: service.description,
      category: service.category,
      area: service.area,
      price: String(service.price),
      priceUnit: service.priceUnit,
      currency: service.currency,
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
        category: form.category,
        area: form.area,
        price: Number(form.price),
        priceUnit: form.priceUnit,
        currency: form.currency,
      };
      const service = editingId ? await updateService(editingId, input) : await createService(input);
      setServices((prev) => {
        if (!prev) return [service];
        return editingId ? prev.map((s) => (s.id === service.id ? service : s)) : [service, ...prev];
      });
      setSaved(true);
      resetForm();
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await logoutProvider();
    router.push("/provider/login");
    router.refresh();
  }

  return (
    <DashboardShell
      title={provider.displayName}
      subtitle="Manage your services, requests, and conversations."
      active={tab}
      onNavigate={(id) => setTab(id as Tab)}
      onLogout={handleLogout}
      nav={[
        { id: "services", label: t.providerDashboard.servicesTab, icon: Briefcase },
        { id: "messages", label: t.providerDashboard.messagesTab, icon: MessageSquare },
      ]}
      stats={[
        { label: t.providerDashboard.yourServices, value: services?.length ?? "—" },
        { label: t.admin.approved, value: services?.filter((s) => s.status === "APPROVED").length ?? "—" },
        { label: t.providerDashboard.messagesTab, value: conversations?.length ?? "—" },
      ]}
    >
      {tab === "services" && (
        <div className="w-full flex flex-col gap-6">
          {!showForm && (
            <button
              onClick={() => setShowForm(true)}
              className="border border-border-strong px-4 py-2.5 text-sm font-medium hover:bg-border-strong hover:text-surface transition-colors"
            >
              + {t.providerDashboard.addServiceHeading}
            </button>
          )}

          {showForm && (
            <form onSubmit={handleSubmit} className="panel-raised grid gap-4 p-6 lg:grid-cols-2">
              <p className="font-display text-lg lg:col-span-2">{t.providerDashboard.addServiceHeading}</p>

              <label className="flex flex-col gap-1 text-sm">
                {t.providerDashboard.titleLabel}
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
                />
              </label>

              <label className="flex flex-col gap-1 text-sm">
                {t.providerDashboard.categoryLabel}
                <input
                  type="text"
                  required
                  placeholder="Driver, Cleaning, Photography…"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
                />
              </label>

              <label className="flex flex-col gap-1 text-sm lg:col-span-2">
                {t.providerDashboard.descriptionLabel}
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt resize-none"
                />
              </label>

              <label className="flex flex-col gap-1 text-sm">
                {t.providerDashboard.areaLabel}
                <input
                  type="text"
                  required
                  value={form.area}
                  onChange={(e) => setForm({ ...form, area: e.target.value })}
                  className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
                />
              </label>

              <div className="flex gap-3">
                <label className="flex flex-1 flex-col gap-1 text-sm">
                  {t.providerDashboard.priceLabel}
                  <input
                    type="number"
                    min={1}
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
                  />
                </label>
                <label className="flex flex-col gap-1 text-sm">
                  {t.providerDashboard.priceUnitLabel}
                  <select
                    value={form.priceUnit}
                    onChange={(e) => setForm({ ...form, priceUnit: e.target.value })}
                    className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
                  >
                    <option value="hour">{t.servicesPage.unit.hour}</option>
                    <option value="day">{t.servicesPage.unit.day}</option>
                    <option value="job">{t.servicesPage.unit.job}</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1 text-sm">
                  {t.providerDashboard.currencyLabel}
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
              </div>

              <div className="flex gap-2 lg:col-span-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-foreground text-surface py-2.5 text-sm font-medium hover:bg-cobalt disabled:opacity-50 transition-colors"
                >
                  {editingId ? t.providerDashboard.saveChanges : t.providerDashboard.submitService}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="border border-border-strong px-4 py-2.5 text-sm font-medium hover:bg-border-strong hover:text-surface transition-colors"
                >
                  {t.providerDashboard.cancelEdit}
                </button>
              </div>
              {saved && <p className="lg:col-span-2 text-xs text-saffron text-center">{t.providerDashboard.saved}</p>}
            </form>
          )}

          <div>
            <p className="eyebrow text-cobalt text-sm mb-3">{t.providerDashboard.yourServices}</p>
            {services === null ? (
              <div className="h-8 w-8 mx-auto rounded-full border-2 border-cobalt border-t-transparent animate-spin" />
            ) : services.length === 0 ? (
              <p className="text-sm text-muted">{t.providerDashboard.noServices}</p>
            ) : (
              <div className="border-t border-border-strong">
                {services.map((service) => (
                  <div key={service.id} className="flex items-center justify-between border-b border-border py-3.5">
                    <div>
                      <p className="font-display text-sm">{service.title}</p>
                      <p className="text-xs text-muted">
                        {service.price} {service.currency} / {t.servicesPage.unit[service.priceUnit]} ·{" "}
                        <span className={STATUS_COLOR[service.status]}>
                          {t.admin[service.status === "PENDING" ? "pending" : service.status === "APPROVED" ? "approved" : "rejected"]}
                        </span>
                      </p>
                    </div>
                    <button onClick={() => startEdit(service)} className="text-sm text-cobalt hover:underline shrink-0">
                      {t.providerDashboard.editService}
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
            <p className="text-sm text-muted text-center">{t.providerDashboard.noConversations}</p>
          ) : (
            <div className="border-t border-border-strong">
              {conversations.map((c) => (
                <Link
                  key={c.id}
                  href={`/provider/messages/${c.id}`}
                  className="flex items-center justify-between border-b border-border py-3.5 hover:bg-surface-raised transition-colors"
                >
                  <div>
                    <p className="font-display text-sm">
                      {c.user.displayName} · {c.service.title}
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
