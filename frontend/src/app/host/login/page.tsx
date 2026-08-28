"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { loginHost } from "@/lib/stayApi";

export default function HostLoginPage() {
  const { dict: t } = useLocale();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await loginHost({ email, password });
      router.push("/host/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex-1 flex items-center justify-center px-5 py-16 zellige-pattern">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm flex flex-col gap-4 bg-surface border border-border-strong p-7"
      >
        <div className="text-center mb-2">
          <p className="eyebrow text-cobalt text-sm mb-1">{t.hostAuth.login.kicker}</p>
          <h1 className="font-display text-2xl">{t.hostAuth.login.title}</h1>
        </div>

        {error && <p className="text-sm text-brick border border-dashed border-brick px-3 py-2">{error}</p>}

        <label className="flex flex-col gap-1 text-sm">
          {t.hostAuth.login.email}
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          {t.hostAuth.login.password}
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
          />
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="mt-2 bg-foreground text-surface py-2.5 text-sm font-medium hover:bg-cobalt disabled:opacity-50 transition-colors"
        >
          {submitting ? t.hostAuth.login.submitting : t.hostAuth.login.submit}
        </button>

        <p className="text-center text-sm text-muted">
          {t.hostAuth.login.noAccount}{" "}
          <Link href="/host/register" className="text-cobalt underline underline-offset-4">
            {t.hostAuth.login.registerLink}
          </Link>
        </p>
      </form>
    </main>
  );
}
