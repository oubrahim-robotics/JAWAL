"use client";

import Link from "next/link";
import { useState } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { registerGuide, uploadCinDocument } from "@/lib/guideApi";
import { LANGUAGES } from "@/lib/types";
import { GUIDE_QUIZ } from "@/lib/guideQuiz";
import AuthSplit from "@/components/AuthSplit";
import PhotoUploadField from "@/components/PhotoUploadField";
import { FileCheck2 } from "lucide-react";

export default function GuideRegisterPage() {
  const { dict: t } = useLocale();
  const [displayName, setDisplayName] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [bio, setBio] = useState("");
  const [area, setArea] = useState("");
  const [languages, setLanguages] = useState<string[]>([]);
  const [specialties, setSpecialties] = useState("");
  const [priceRange, setPriceRange] = useState("");
  const [cinDocumentUrl, setCinDocumentUrl] = useState("");
  const [uploadingCin, setUploadingCin] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<number[]>([-1, -1, -1, -1]);
  const quiz = GUIDE_QUIZ;

  function toggleLanguage(label: string) {
    setLanguages((prev) => (prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label]));
  }

  async function handleCin(file?: File) {
    if (!file) return;
    setUploadError(null);
    setUploadingCin(true);
    try {
      const url = await uploadCinDocument(file);
      setCinDocumentUrl(url);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "CIN upload failed.");
    } finally {
      setUploadingCin(false);
    }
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
        cinDocumentUrl,
        quizAnswers,
      });
      window.location.href = "/guide/dashboard";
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

        <div className="sm:col-span-2">
          <PhotoUploadField label="Profile photo" hint="Required. Use a clear portrait photo." value={photoUrl} onChange={setPhotoUrl} required />
        </div>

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

        <div className="sm:col-span-2 border-t border-border pt-5">
          <label className="flex cursor-pointer flex-col gap-3 border border-dashed border-border-strong bg-background p-5 text-sm hover:border-cobalt">
            <span className="flex items-center gap-2 font-medium"><FileCheck2 size={18} className="text-saffron" />CIN (national ID card)</span>
            <span className="text-xs text-muted">Required and visible only to administrators, for identity verification. PDF or image, up to 10 MB.</span>
            <input type="file" required={!cinDocumentUrl} accept="application/pdf,image/jpeg,image/png,image/webp" className="text-xs" onChange={(e) => handleCin(e.target.files?.[0])} />
            <span className="text-xs text-saffron">{uploadingCin ? "Uploading…" : cinDocumentUrl ? "Document securely uploaded" : "Required"}</span>
          </label>
          {uploadError && <p className="mt-2 text-sm text-brick">{uploadError}</p>}
        </div>

        <fieldset className="sm:col-span-2 mt-4 border-t border-border pt-6"><legend className="font-display text-xl">Guide qualification quiz</legend><p className="mb-5 mt-1 text-xs text-muted">Answer at least 3 of 4 correctly to submit your application.</p><div className="space-y-6">{quiz.map((item, questionIndex) => <div key={item.q}><p className="mb-2 text-sm font-medium">{questionIndex + 1}. {item.q}</p><div className="grid gap-2">{item.a.map((answer, answerIndex) => <label key={answer} className={`flex cursor-pointer items-center gap-3 border px-4 py-3 text-sm ${quizAnswers[questionIndex] === answerIndex ? "border-cobalt bg-cobalt/5" : "border-border"}`}><input type="radio" name={`quiz-${questionIndex}`} required checked={quizAnswers[questionIndex] === answerIndex} onChange={() => setQuizAnswers(current => current.map((value, index) => index === questionIndex ? answerIndex : value))}/>{answer}</label>)}</div></div>)}</div></fieldset>

        <button
          type="submit"
          disabled={submitting || uploadingCin || !cinDocumentUrl}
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
