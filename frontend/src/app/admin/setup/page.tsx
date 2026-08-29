"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function AdminSetupPage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [alreadySetUp, setAlreadySetUp] = useState(false);
  const [masterKey, setMasterKey] = useState("");
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/admin-auth/setup")
      .then((res) => res.json())
      .then((data) => setAlreadySetUp(!data.needsSetup))
      .catch(() => {})
      .finally(() => setChecking(false));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin-auth/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ masterKey, email, password, displayName }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Setup failed.");
      }
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Setup failed.");
    } finally {
      setSubmitting(false);
    }
  }

  if (checking) return null;

  if (alreadySetUp) {
    return (
      <main className="flex-1 flex items-center justify-center px-5 py-16 zellige-pattern">
        <div className="w-full max-w-sm flex flex-col items-center gap-3 border border-border-strong bg-surface p-7 text-center">
          <p className="text-sm text-muted">Admin accounts already exist. Ask a super admin to invite you instead.</p>
          <Link href="/admin/login" className="text-sm text-cobalt underline underline-offset-4">
            Go to admin login
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 flex items-center justify-center px-5 py-16 zellige-pattern">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm flex flex-col gap-4 bg-surface border border-border-strong p-7"
      >
        <div className="text-center mb-2">
          <p className="eyebrow text-cobalt text-sm mb-1">Admin</p>
          <h1 className="font-display text-2xl">Set up the first admin</h1>
          <p className="text-xs text-muted mt-1">
            This creates the first super admin account. You'll need the setup key from the server's environment.
          </p>
        </div>

        {error && <p className="text-sm text-brick border border-dashed border-brick px-3 py-2">{error}</p>}

        <label className="flex flex-col gap-1 text-sm">
          Setup key
          <input
            type="password"
            required
            autoFocus
            value={masterKey}
            onChange={(e) => setMasterKey(e.target.value)}
            placeholder="ADMIN_PASSWORD from .env"
            className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          Your name
          <input
            type="text"
            required
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          Email
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          Password
          <input
            type="password"
            required
            minLength={8}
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
          {submitting ? "Creating…" : "Create super admin"}
        </button>
      </form>
    </main>
  );
}
