"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { loginHost } from "@/lib/stayApi";
import AuthSplit from "@/components/AuthSplit";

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
    <AuthSplit eyebrow={t.hostAuth.login.kicker} title={t.hostAuth.login.title} variant="host">
      <form
        onSubmit={handleSubmit}
        className="flex w-full flex-col gap-5"
      >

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
          className="mt-2 bg-cobalt text-white py-4 text-sm font-medium hover:bg-cobalt-light disabled:opacity-50 transition-colors"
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
    </AuthSplit>
  );
}
