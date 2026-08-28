"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { changeGuidePassword, fetchGuideConversations, fetchGuideIncomingBookings, fetchGuideReviews, logoutGuide, updateGuideProfile } from "@/lib/guideApi";
import { GuideBookingDTO, GuideConversationDTO, GuideProfile, LANGUAGES, ReviewsResponse } from "@/lib/types";
import { useLocale } from "./LocaleProvider";
import DashboardShell, { MiniChart } from "./DashboardShell";
import { MessageSquare, Settings, Star, UserRound } from "lucide-react";

type Tab = "profile" | "messages" | "reviews" | "settings";

export default function GuideDashboard({ initialGuide }: { initialGuide: GuideProfile }) {
  const { dict: t } = useLocale();
  const router = useRouter();
  const [guide, setGuide] = useState(initialGuide);
  const [tab, setTab] = useState<Tab>("profile");
  const [displayName, setDisplayName] = useState(initialGuide.displayName);
  const [photoUrl, setPhotoUrl] = useState(initialGuide.photoUrl ?? "");
  const [bio, setBio] = useState(initialGuide.bio);
  const [area, setArea] = useState(initialGuide.area);
  const [languages, setLanguages] = useState<string[]>(initialGuide.languages);
  const [specialties, setSpecialties] = useState(initialGuide.specialties.join(", "));
  const [priceRange, setPriceRange] = useState(initialGuide.priceRange ?? "");
  const [dailyRate, setDailyRate] = useState(initialGuide.dailyRate ? String(initialGuide.dailyRate) : "");
  const [currency, setCurrency] = useState(initialGuide.currency ?? "MAD");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [conversations, setConversations] = useState<GuideConversationDTO[] | null>(null);
  const [bookings, setBookings] = useState<GuideBookingDTO[] | null>(null);
  const [reviews, setReviews] = useState<ReviewsResponse | null>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [passwordSaving, setPasswordSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      fetchGuideConversations().then(setConversations),
      fetchGuideIncomingBookings().then(setBookings),
      fetchGuideReviews(initialGuide.id).then(setReviews),
    ]).catch(() => undefined);
  }, [initialGuide.id]);

  const paidBookings = useMemo(() => bookings?.filter((booking) => booking.status === "PAID") ?? [], [bookings]);
  const revenue = paidBookings.reduce((sum, booking) => sum + booking.totalPrice, 0);
  const revenueCurrency = paidBookings[0]?.currency ?? guide.currency;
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
        photoUrl,
        bio,
        area,
        languages,
        specialties: specialties
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        priceRange,
        dailyRate: Number(dailyRate) || undefined,
        currency,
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
  async function handlePasswordChange(e: React.FormEvent) {
    e.preventDefault(); setPasswordMessage(null);
    if (newPassword !== confirmPassword) { setPasswordMessage("New passwords do not match."); return; }
    setPasswordSaving(true);
    try { await changeGuidePassword(currentPassword, newPassword); setCurrentPassword(""); setNewPassword(""); setConfirmPassword(""); setPasswordMessage("Password updated successfully."); }
    catch (error) { setPasswordMessage(error instanceof Error ? error.message : "Password update failed."); }
    finally { setPasswordSaving(false); }
  }

  return (
    <DashboardShell title={guide.displayName} subtitle="Manage your public profile, conversations and traveler activity." active={tab} onNavigate={(id) => setTab(id as Tab)} onLogout={handleLogout}
      nav={[{ id: "profile", label: t.guideDashboard.profileTab, icon: UserRound }, { id: "messages", label: t.guideDashboard.messagesTab, icon: MessageSquare }, { id: "reviews", label: "Reviews", icon: Star }, { id: "settings", label: "Settings", icon: Settings }]}
      stats={[{ label: "Paid bookings", value: bookings ? paidBookings.length : "—" }, { label: "Revenue", value: bookings ? `${revenue} ${revenueCurrency}` : "—" }, { label: "Rating", value: reviews ? (averageRating ? `${averageRating.toFixed(1)}/5` : "No reviews") : "—" }, { label: "Conversations", value: conversations?.length ?? "—" }]}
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
          <label className="sm:col-span-2 flex flex-col gap-1 text-sm">Profile photo URL<input type="url" required value={photoUrl} onChange={e => setPhotoUrl(e.target.value)} className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt" />{photoUrl && <span className="mt-2 h-24 w-24 rounded-full bg-cover bg-center" style={{ backgroundImage: `url(${photoUrl})` }} />}</label>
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
      {tab === "reviews" && (
        <div className="grid gap-6 xl:grid-cols-[320px_1fr]">
          <div className="panel-raised p-7"><p className="text-xs uppercase tracking-wider text-muted">Average rating</p><p className="mt-4 font-display text-5xl">{reviews?.average ? reviews.average.toFixed(1) : "—"}<span className="text-xl text-muted"> / 5</span></p><p className="mt-2 text-sm text-muted">Based on {reviews?.count ?? 0} verified traveler reviews</p></div>
          <div className="panel-raised p-6">
            <h2 className="mb-5 font-display text-2xl">Traveler reviews</h2>
            {!reviews ? <div className="h-8 w-8 animate-spin rounded-full border-2 border-cobalt border-t-transparent"/> : reviews.reviews.length === 0 ? <p className="py-12 text-center text-sm text-muted">No reviews yet.</p> : <div className="divide-y divide-border">{reviews.reviews.map(review => <article key={review.id} className="py-5 first:pt-0"><div className="flex items-center justify-between gap-4"><div><p className="font-medium">{review.reviewerName}</p><p className="text-xs text-muted">{new Date(review.createdAt).toLocaleDateString()}</p></div><div className="flex items-center gap-1 text-cobalt"><Star size={16} fill="currentColor"/><span className="text-sm font-medium">{review.rating}/5</span></div></div>{review.comment && <p className="mt-3 text-sm leading-relaxed text-muted">{review.comment}</p>}</article>)}</div>}
          </div>
        </div>
      )}
      {tab === "settings" && (
        <div className="grid items-start gap-6 xl:grid-cols-[.7fr_1.3fr]">
          <div className="panel-raised p-7"><Settings size={24} className="text-cobalt"/><h2 className="mt-5 font-display text-2xl">Guide settings</h2><p className="mt-2 text-sm leading-relaxed text-muted">Configure how your services and pricing appear to travelers. Account email is managed securely and cannot be changed here.</p><div className="mt-6 border-t border-border pt-5"><p className="text-xs uppercase tracking-wider text-muted">Account email</p><p className="mt-1 text-sm">{guide.email}</p></div></div>
          <div className="grid gap-6"><form onSubmit={handleSaveProfile} className="panel-raised p-7">
            <div className="mb-7"><h2 className="font-display text-2xl">Pricing and availability</h2><p className="mt-1 text-sm text-muted">These values are shown on your public guide profile.</p></div>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="flex flex-col gap-2 text-sm">Daily rate<input type="number" min={1} value={dailyRate} onChange={e => setDailyRate(e.target.value)} className="border border-border bg-surface-raised px-4 py-3 outline-none focus:border-cobalt" placeholder="350"/></label>
              <label className="flex flex-col gap-2 text-sm">Currency<select value={currency} onChange={e => setCurrency(e.target.value)} className="border border-border bg-surface-raised px-4 py-3 outline-none focus:border-cobalt">{["MAD", "EUR", "USD"].map(value => <option key={value}>{value}</option>)}</select></label>
              <label className="sm:col-span-2 flex flex-col gap-2 text-sm">Display price range<input value={priceRange} onChange={e => setPriceRange(e.target.value)} className="border border-border bg-surface-raised px-4 py-3 outline-none focus:border-cobalt" placeholder="300–500 MAD / day"/></label>
            </div>
            <div className="mt-7 flex items-center gap-4 border-t border-border pt-6"><button type="submit" disabled={saving} className="bg-cobalt px-6 py-3 text-sm font-medium text-white hover:bg-cobalt-light disabled:opacity-50">{saving ? "Saving…" : "Save settings"}</button>{saved && <span className="text-sm text-saffron">Settings saved</span>}</div>
          </form><form onSubmit={handlePasswordChange} className="panel-raised p-7"><div className="mb-6"><h2 className="font-display text-2xl">Change password</h2><p className="mt-1 text-sm text-muted">Use at least eight characters and choose a password you do not use elsewhere.</p></div><div className="grid gap-4"><label className="text-sm">Current password<input type="password" required value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} className="mt-2 w-full border border-border bg-surface-raised px-4 py-3 outline-none focus:border-cobalt"/></label><div className="grid gap-4 sm:grid-cols-2"><label className="text-sm">New password<input type="password" required minLength={8} value={newPassword} onChange={e => setNewPassword(e.target.value)} className="mt-2 w-full border border-border bg-surface-raised px-4 py-3 outline-none focus:border-cobalt"/></label><label className="text-sm">Confirm new password<input type="password" required minLength={8} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="mt-2 w-full border border-border bg-surface-raised px-4 py-3 outline-none focus:border-cobalt"/></label></div><div className="flex items-center gap-4"><button type="submit" disabled={passwordSaving} className="bg-foreground px-6 py-3 text-sm text-surface disabled:opacity-50">{passwordSaving ? "Updating…" : "Update password"}</button>{passwordMessage && <span className={`text-sm ${passwordMessage.includes("success") ? "text-saffron" : "text-brick"}`}>{passwordMessage}</span>}</div></div></form></div>
        </div>
      )}
    </DashboardShell>
  );
}
