"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { fetchGuideConversations, logoutGuide, updateGuideProfile } from "@/lib/guideApi";
import { GuideConversationDTO, GuideProfile, LANGUAGES } from "@/lib/types";
import { useLocale } from "./LocaleProvider";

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
    <main className="flex-1 flex flex-col items-center px-5 py-10 gap-6 zellige-pattern">
      <div className="w-full max-w-xl flex items-center justify-between">
        <h1 className="font-display text-2xl">{guide.displayName}</h1>
        <button onClick={handleLogout} className="text-sm text-brick hover:underline">
          {t.guideDashboard.logout}
        </button>
      </div>

      {guide.status === "PENDING" && (
        <p className="w-full max-w-xl border border-dashed border-saffron px-4 py-3 text-sm text-saffron">
          {t.guideDashboard.pendingBanner}
        </p>
      )}
      {guide.status === "REJECTED" && (
        <p className="w-full max-w-xl border border-dashed border-brick px-4 py-3 text-sm text-brick">
          {t.guideDashboard.rejectedBanner}
        </p>
      )}
      {guide.status === "APPROVED" && (
        <p className="w-full max-w-xl border border-dashed border-cobalt px-4 py-3 text-sm text-cobalt">
          {t.guideDashboard.approvedBanner}
        </p>
      )}

      <div className="w-full max-w-xl flex gap-2">
        <button
          onClick={() => setTab("profile")}
          className={`px-4 py-2 text-sm font-medium border transition-colors ${
            tab === "profile" ? "bg-cobalt text-surface border-cobalt" : "bg-surface text-muted border-border"
          }`}
        >
          {t.guideDashboard.profileTab}
        </button>
        <button
          onClick={() => setTab("messages")}
          className={`px-4 py-2 text-sm font-medium border transition-colors ${
            tab === "messages" ? "bg-cobalt text-surface border-cobalt" : "bg-surface text-muted border-border"
          }`}
        >
          {t.guideDashboard.messagesTab}
        </button>
      </div>

      {tab === "profile" && (
        <form onSubmit={handleSaveProfile} className="w-full max-w-xl flex flex-col gap-4 bg-surface border border-border-strong p-7">
          <label className="flex flex-col gap-1 text-sm">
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

          <div className="flex flex-col gap-2 text-sm">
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
            className="mt-2 bg-foreground text-surface py-2.5 text-sm font-medium hover:bg-cobalt disabled:opacity-50 transition-colors"
          >
            {t.guideDashboard.saveProfile}
          </button>
          {saved && <p className="text-xs text-saffron text-center">{t.guideDashboard.saved}</p>}
        </form>
      )}

      {tab === "messages" && (
        <div className="w-full max-w-xl">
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
    </main>
  );
}
