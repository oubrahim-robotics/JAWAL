"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { fetchGuideConversations, fetchGuideIncomingBookings, fetchGuideReviews, logoutGuide, updateGuideProfile } from "@/lib/guideApi";
import { GuideBookingDTO, GuideConversationDTO, GuideProfile, LANGUAGES, ReviewsResponse } from "@/lib/types";
import { useLocale } from "./LocaleProvider";
import DashboardShell, { MiniChart } from "./DashboardShell";

type Tab = "profile" | "messages";

export default function GuideDashboard({ initialGuide }: { initialGuide: GuideProfile }) {
  const { dict: t } = useLocale();
  const router = useRouter();
  const [guide, setGuide] = useState(initialGuide);
  const [tab, setTab] = useState<Tab>("profile");
  const [displayName, setDisplayName] = useState(initialGuide.displayName);
  const [bio, setBio] = useState(initialGuide.bio);
  const [area, setArea] = useState(initialGuide.area);
  const [languages, setLanguages] = useState<string[]>(initialGuide.languages);
  const [specialties, setSpecialties] = useState(initialGuide.specialties.join(", "));
  const [priceRange, setPriceRange] = useState(initialGuide.priceRange ?? "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [conversations, setConversations] = useState<GuideConversationDTO[] | null>(null);
  const [bookings, setBookings] = useState<GuideBookingDTO[] | null>(null);
  const [reviews, setReviews] = useState<ReviewsResponse | null>(null);

  useEffect(() => {
    Promise.all([
      fetchGuideConversations().then(setConversations),
      fetchGuideIncomingBookings().then(setBookings),
      fetchGuideReviews(initialGuide.id).then(setReviews),
    ]).catch(() => undefined);
  }, [initialGuide.id]);

  const paidBookings = useMemo(() => bookings?.filter((booking) => booking.status === "PAID") ?? [], [bookings]);
  const revenue = paidBookings.reduce((sum, booking) => sum + booking.totalPrice, 0);
  const currency = paidBookings[0]?.currency ?? guide.currency;
  const averageRating = reviews?.average ?? 0;
  const bookingTrend = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 8 }, (_, index) => {
      const start = new Date(now.getFullYear(), now.getMonth() - (7 - index), 1);
      const end = new Date(now.getFullYear(), now.getMonth() - (6 - index), 1);
      return paidBookings.filter((booking) => { const date = new Date(booking.createdAt); return date >= start && date < end; }).length;
    });
  }, [paidBookings]);

  useEffect(() => {
    if (tab === "messages" && conversations === null) {
      fetchGuideConversations()
        .then(setConversations)
        .catch(() => setConversations([]));
    }
  }, [tab, conversations]);

  function toggleLanguage(label: string) {
    setLanguages((prev) => (prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label]));
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      const updated = await updateGuideProfile({
        displayName,
        bio,
        area,
        languages,
        specialties: specialties
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        priceRange,
      });
      setGuide(updated);
      setSaved(true);
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await logoutGuide();
    router.push("/guide/login");
    router.refresh();
  }

  return (
    <DashboardShell title={guide.displayName} subtitle="Manage your public profile, conversations and traveler activity." active={tab} onNavigate={(id) => setTab(id as Tab)} onLogout={handleLogout}
      nav={[{ id: "profile", label: t.guideDashboard.profileTab, icon: "◈" }, { id: "messages", label: t.guideDashboard.messagesTab, icon: "✉" }]}
      stats={[{ label: "Paid bookings", value: bookings ? paidBookings.length : "—" }, { label: "Revenue", value: bookings ? `${revenue} ${currency}` : "—" }, { label: "Rating", value: reviews ? (averageRating ? `${averageRating.toFixed(1)}/5` : "No reviews") : "—" }, { label: "Conversations", value: conversations?.length ?? "—" }]}
    >

      {guide.status === "PENDING" && (
        <p className="mb-6 w-full border border-dashed border-saffron px-4 py-3 text-sm text-saffron">
          {t.guideDashboard.pendingBanner}
        </p>
      )}
      {guide.status === "REJECTED" && (
        <p className="mb-6 w-full border border-dashed border-brick px-4 py-3 text-sm text-brick">
          {t.guideDashboard.rejectedBanner}
        </p>
      )}
      {guide.status === "APPROVED" && (
        <p className="mb-6 w-full border border-dashed border-cobalt px-4 py-3 text-sm text-cobalt">
          {t.guideDashboard.approvedBanner}
        </p>
      )}

      {tab === "profile" && (
        <div className="grid items-start gap-6 xl:grid-cols-[.8fr_1.2fr]">
        <div className="panel-raised p-6"><div className="flex items-center justify-between"><div><p className="text-sm font-medium">Booking activity</p><p className="text-xs text-muted">Paid bookings over the last 8 months</p></div><span className="text-sm text-saffron">{paidBookings.length} total</span></div><MiniChart values={bookingTrend} />{bookingTrend.every(value => value === 0) && <p className="-mt-8 text-center text-xs text-muted">No paid booking activity yet.</p>}</div>
        <form onSubmit={handleSaveProfile} className="panel-raised w-full grid gap-4 p-7 sm:grid-cols-2">
          <label className="sm:col-span-2 flex flex-col gap-1 text-sm">
            {t.guideAuth.register.displayName}
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
            />
          </label>

          <label className="flex flex-col gap-1 text-sm">
            {t.guideAuth.register.bioLabel}
            <textarea
              required
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt resize-none"
            />
          </label>

          <label className="flex flex-col gap-1 text-sm">
            {t.guideAuth.register.areaLabel}
            <input
              type="text"
              required
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
            />
          </label>

          <div className="sm:col-span-2 flex flex-col gap-2 text-sm">
            {t.guideAuth.register.languagesLabel}
            <div className="flex flex-wrap gap-1.5">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => toggleLanguage(lang.label)}
                  className={`px-3 py-1.5 text-xs font-medium border transition-colors ${
                    languages.includes(lang.label)
                      ? "bg-cobalt text-surface border-cobalt"
                      : "bg-surface text-muted border-border"
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>

          <label className="flex flex-col gap-1 text-sm">
            {t.guideAuth.register.specialtiesLabel}
            <input
              type="text"
              value={specialties}
              onChange={(e) => setSpecialties(e.target.value)}
              className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
            />
          </label>

          <label className="flex flex-col gap-1 text-sm">
            {t.guideAuth.register.priceRangeLabel}
            <input
              type="text"
              value={priceRange}
              onChange={(e) => setPriceRange(e.target.value)}
              className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
            />
          </label>

          <button
            type="submit"
            disabled={saving}
            className="sm:col-span-2 mt-2 bg-cobalt text-white py-3 text-sm font-medium hover:bg-cobalt-light disabled:opacity-50 transition-colors"
          >
            {t.guideDashboard.saveProfile}
          </button>
          {saved && <p className="text-xs text-saffron text-center">{t.guideDashboard.saved}</p>}
        </form></div>
      )}

      {tab === "messages" && (
        <div className="panel-raised w-full p-6">
          {conversations === null ? (
            <div className="h-8 w-8 mx-auto rounded-full border-2 border-cobalt border-t-transparent animate-spin" />
          ) : conversations.length === 0 ? (
            <p className="text-sm text-muted text-center">{t.guideDashboard.noConversations}</p>
          ) : (
            <div className="border-t border-border-strong">
              {conversations.map((c) => (
                <Link
                  key={c.id}
                  href={`/guide/messages/${c.id}`}
                  className="flex items-center justify-between border-b border-border py-3.5 hover:bg-surface-raised transition-colors"
                >
                  <div>
                    <p className="font-display text-sm">{c.user.displayName}</p>
                    {c.lastMessage && (
                      <p className="text-xs text-muted line-clamp-1">{c.lastMessage.body}</p>
                    )}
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
