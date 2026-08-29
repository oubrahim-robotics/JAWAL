"use client";

import { ShieldCheck, Trash2, UserPlus } from "lucide-react";
import { useState } from "react";
import { AdminDTO } from "@/lib/types";

export default function AdminAdminList({
  initialAdmins,
  currentAdminId,
}: {
  initialAdmins: AdminDTO[];
  currentAdminId: string;
}) {
  const [admins, setAdmins] = useState(initialAdmins);
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"MODERATOR" | "SUPER_ADMIN">("MODERATOR");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/admins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, displayName, password, role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to create admin.");
      setAdmins((prev) => [...prev, data.admin]);
      setEmail("");
      setDisplayName("");
      setPassword("");
      setRole("MODERATOR");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleRole(admin: AdminDTO) {
    const nextRole = admin.role === "SUPER_ADMIN" ? "MODERATOR" : "SUPER_ADMIN";
    const res = await fetch(`/api/admin/admins/${admin.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: nextRole }),
    });
    if (res.ok) {
      const data = await res.json();
      setAdmins((prev) => prev.map((a) => (a.id === admin.id ? data.admin : a)));
    }
  }

  async function remove(admin: AdminDTO) {
    if (!window.confirm(`Remove ${admin.displayName}'s admin access?`)) return;
    const res = await fetch(`/api/admin/admins/${admin.id}`, { method: "DELETE" });
    if (res.ok) setAdmins((prev) => prev.filter((a) => a.id !== admin.id));
  }

  return (
    <div className="flex flex-col gap-8">
      <form onSubmit={handleInvite} className="panel-raised flex flex-wrap items-end gap-4 p-6">
        <label className="flex flex-col gap-1 text-sm">
          Name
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
        <label className="flex flex-col gap-1 text-sm">
          Role
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as "MODERATOR" | "SUPER_ADMIN")}
            className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
          >
            <option value="MODERATOR">Moderator</option>
            <option value="SUPER_ADMIN">Super admin</option>
          </select>
        </label>
        <button
          type="submit"
          disabled={submitting}
          className="flex items-center gap-2 bg-cobalt px-5 py-2.5 text-sm font-medium text-white hover:bg-cobalt-light disabled:opacity-50"
        >
          <UserPlus size={16} />
          Invite
        </button>
        {error && <p className="w-full text-sm text-brick">{error}</p>}
      </form>

      <div className="panel-raised overflow-hidden">
        <div className="hidden grid-cols-[1.2fr_1fr_.8fr_auto] gap-5 border-b border-border bg-background/70 px-6 py-3 text-xs uppercase tracking-wider text-muted md:grid">
          <span>Name</span>
          <span>Email</span>
          <span>Role</span>
          <span>Actions</span>
        </div>
        {admins.map((admin) => (
          <div
            key={admin.id}
            className="grid gap-3 border-b border-border p-5 last:border-0 md:grid-cols-[1.2fr_1fr_.8fr_auto] md:items-center md:px-6"
          >
            <p className="font-medium">
              {admin.displayName}
              {admin.id === currentAdminId && <span className="ml-2 text-xs text-muted">(you)</span>}
            </p>
            <p className="text-sm text-muted">{admin.email}</p>
            <span
              className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs ${
                admin.role === "SUPER_ADMIN" ? "bg-cobalt/10 text-cobalt" : "bg-background text-muted"
              }`}
            >
              {admin.role === "SUPER_ADMIN" && <ShieldCheck size={13} />}
              {admin.role === "SUPER_ADMIN" ? "Super admin" : "Moderator"}
            </span>
            <div className="flex gap-3">
              <button onClick={() => toggleRole(admin)} className="text-xs text-cobalt hover:underline">
                Make {admin.role === "SUPER_ADMIN" ? "moderator" : "super admin"}
              </button>
              {admin.id !== currentAdminId && (
                <button onClick={() => remove(admin)} className="flex items-center gap-1 text-xs text-brick hover:underline">
                  <Trash2 size={13} />
                  Remove
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
