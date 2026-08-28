"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { registerHost } from "@/lib/stayApi";

export default function HostRegisterPage() {
  const { dict: t } = useLocale();
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [bio, setBio] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await registerHost({ email, password, displayName, bio });
      router.push("/host/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex-1 flex items-center justify-center px-5 py-16 zellige-pattern">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md flex flex-col gap-4 bg-surface border border-border-strong p-7"
      >
        <div className="text-center mb-2">
          <p className="eyebrow text-cobalt text-sm mb-1">{t.hostAuth.register.kicker}</p>
          <h1 className="font-display text-2xl">{t.hostAuth.register.title}</h1>
        </div>

        {error && <p className="text-sm text-brick border border-dashed border-brick px-3 py-2">{error}</p>}

        <label className="flex flex-col gap-1 text-sm">
          {t.hostAuth.register.displayName}
          <input
            type="text"
            required
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          {t.hostAuth.register.email}
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          {t.hostAuth.register.password}
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
          />
          <span className="text-xs text-muted">{t.hostAuth.register.passwordHint}</span>
        </label>

        <label className="flex flex-col gap-1 text-sm">
          {t.hostAuth.register.bioLabel}
          <textarea
            required
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt resize-none"
          />
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="mt-2 bg-foreground text-surface py-2.5 text-sm font-medium hover:bg-cobalt disabled:opacity-50 transition-colors"
        >
          {submitting ? t.hostAuth.register.submitting : t.hostAuth.register.submit}
        </button>

        <p className="text-center text-sm text-muted">
          {t.hostAuth.register.haveAccount}{" "}
          <Link href="/host/login" className="text-cobalt underline underline-offset-4">
            {t.hostAuth.register.loginLink}
          </Link>
        </p>
      </form>
    </main>
  );
}
