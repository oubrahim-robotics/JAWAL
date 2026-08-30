"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { useLocale } from "@/components/LocaleProvider";
import AuthSplit from "@/components/AuthSplit";

export default function RegisterPage() {
  const { register } = useAuth();
  const { dict: t } = useLocale();
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await register(email, password, displayName);
      router.push("/scan");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthSplit eyebrow={t.auth.register.kicker} title={t.auth.register.title}>
      <form
        onSubmit={handleSubmit}
        className="flex w-full flex-col gap-5"
      >

        {error && <p className="text-sm text-brick border border-dashed border-brick px-3 py-2">{error}</p>}

        <label className="flex flex-col gap-1 text-sm">
          {t.auth.register.displayName}
          <input
            type="text"
            required
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          {t.auth.register.email}
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          {t.auth.register.password}
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
          />
          <span className="text-xs text-muted">{t.auth.register.passwordHint}</span>
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="mt-2 bg-cobalt text-white py-4 text-sm font-medium hover:bg-cobalt-light disabled:opacity-50 transition-colors"
        >
          {submitting ? t.auth.register.submitting : t.auth.register.submit}
        </button>

        <p className="text-center text-sm text-muted">
          {t.auth.register.haveAccount}{" "}
          <Link href="/login" className="text-cobalt underline underline-offset-4">
            {t.auth.register.loginLink}
          </Link>
        </p>

        <p className="text-center text-sm text-muted border-t border-border pt-5">
          Just exploring?{" "}
          <Link href="/demo" className="text-cobalt underline underline-offset-4">
            Try the full demo
          </Link>{" "}
          — no account needed.
        </p>
      </form>
    </AuthSplit>
  );
}
