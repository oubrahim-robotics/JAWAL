"use client";

import Link from "next/link";
import { useState } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { registerProvider, uploadCinDocument } from "@/lib/providerApi";
import AuthSplit from "@/components/AuthSplit";
import { FileCheck2 } from "lucide-react";

export default function ProviderRegisterPage() {
  const { dict: t } = useLocale();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [bio, setBio] = useState("");
  const [cinDocumentUrl, setCinDocumentUrl] = useState("");
  const [uploadingCin, setUploadingCin] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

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
      await registerProvider({ email, password, displayName, bio, cinDocumentUrl });
      window.location.href = "/provider/dashboard";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthSplit eyebrow={t.providerAuth.register.kicker} title={t.providerAuth.register.title} variant="provider">
      <form onSubmit={handleSubmit} className="flex w-full flex-col gap-5">
        {error && <p className="text-sm text-brick border border-dashed border-brick px-3 py-2">{error}</p>}

        <label className="flex flex-col gap-1 text-sm">
          {t.providerAuth.register.displayName}
          <input
            type="text"
            required
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          {t.providerAuth.register.email}
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          {t.providerAuth.register.password}
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
          />
          <span className="text-xs text-muted">{t.providerAuth.register.passwordHint}</span>
        </label>

        <label className="flex flex-col gap-1 text-sm">
          {t.providerAuth.register.bioLabel}
          <textarea
            required
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt resize-none"
          />
        </label>

        <label className="flex cursor-pointer flex-col gap-3 border border-dashed border-border-strong bg-background p-5 text-sm hover:border-cobalt">
          <span className="flex items-center gap-2 font-medium"><FileCheck2 size={18} className="text-saffron" />CIN (national ID card)</span>
          <span className="text-xs text-muted">Required and visible only to administrators, for identity verification. PDF or image, up to 10 MB.</span>
          <input type="file" required={!cinDocumentUrl} accept="application/pdf,image/jpeg,image/png,image/webp" className="text-xs" onChange={(e) => handleCin(e.target.files?.[0])} />
          <span className="text-xs text-saffron">{uploadingCin ? "Uploading…" : cinDocumentUrl ? "Document securely uploaded" : "Required"}</span>
        </label>
        {uploadError && <p className="text-sm text-brick">{uploadError}</p>}

        <button
          type="submit"
          disabled={submitting || uploadingCin || !cinDocumentUrl}
          className="mt-2 bg-cobalt text-white py-4 text-sm font-medium hover:bg-cobalt-light disabled:opacity-50 transition-colors"
        >
          {submitting ? t.providerAuth.register.submitting : t.providerAuth.register.submit}
        </button>

        <p className="text-center text-sm text-muted">
          {t.providerAuth.register.haveAccount}{" "}
          <Link href="/provider/login" className="text-cobalt underline underline-offset-4">
            {t.providerAuth.register.loginLink}
          </Link>
        </p>
      </form>
    </AuthSplit>
  );
}
