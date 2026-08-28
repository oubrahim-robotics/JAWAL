"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { registerGuide } from "@/lib/guideApi";
import { LANGUAGES } from "@/lib/types";
import AuthSplit from "@/components/AuthSplit";

export default function GuideRegisterPage() {
  const { dict: t } = useLocale();
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [bio, setBio] = useState("");
  const [area, setArea] = useState("");
  const [languages, setLanguages] = useState<string[]>([]);
  const [specialties, setSpecialties] = useState("");
  const [priceRange, setPriceRange] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function toggleLanguage(label: string) {
    setLanguages((prev) => (prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label]));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await registerGuide({
        email,
        password,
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
      });
      router.push("/guide/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthSplit eyebrow={t.guideAuth.register.kicker} title={t.guideAuth.register.title} variant="guide">
      <form
        onSubmit={handleSubmit}
        className="grid w-full gap-4 sm:grid-cols-2"
      >

        {error && <p className="sm:col-span-2 text-sm text-brick border border-dashed border-brick px-3 py-2">{error}</p>}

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

        <label className="sm:col-span-2 flex flex-col gap-1 text-sm">Profile photo URL<input type="url" required value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)} placeholder="https://example.com/portrait.jpg" className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt" /><span className="text-xs text-muted">Required. Use a clear portrait photo.</span></label>

        <label className="flex flex-col gap-1 text-sm">
          {t.guideAuth.register.email}
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          {t.guideAuth.register.password}
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
          />
          <span className="text-xs text-muted">{t.guideAuth.register.passwordHint}</span>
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
            placeholder="History, Food tours, Shopping"
            className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          {t.guideAuth.register.priceRangeLabel}
          <input
            type="text"
            value={priceRange}
            onChange={(e) => setPriceRange(e.target.value)}
            placeholder="200-400 MAD / day"
            className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
          />
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="sm:col-span-2 mt-2 bg-cobalt text-white py-4 text-sm font-medium hover:bg-cobalt-light disabled:opacity-50 transition-colors"
        >
          {submitting ? t.guideAuth.register.submitting : t.guideAuth.register.submit}
        </button>

        <p className="sm:col-span-2 text-xs text-muted text-center">{t.guideAuth.register.pendingNote}</p>

        <p className="sm:col-span-2 text-center text-sm text-muted">
          {t.guideAuth.register.haveAccount}{" "}
          <Link href="/guide/login" className="text-cobalt underline underline-offset-4">
            {t.guideAuth.register.loginLink}
          </Link>
        </p>
      </form>
    </AuthSplit>
  );
}
