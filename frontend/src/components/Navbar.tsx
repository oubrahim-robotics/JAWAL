"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import Logo from "./Logo";
import LanguageSwitcher from "./LanguageSwitcher";
import { useAuth } from "./AuthProvider";
import { useLocale } from "./LocaleProvider";

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const { dict: t } = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const NAV_LINKS = [
    { href: "/", label: t.nav.home },
    { href: "/demo", label: t.nav.demo },
    { href: "/about", label: t.nav.about },
    { href: "/scan", label: t.nav.scan },
    { href: "/plan", label: t.nav.plan },
    { href: "/guides", label: t.nav.guides },
    { href: "/stays", label: t.nav.stays },
  ];

  async function handleLogout() {
    await logout();
    setMenuOpen(false);
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border-strong bg-surface">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-3.5">
        <Link href="/" onClick={() => setMobileOpen(false)}>
          <Logo />
        </Link>

        <nav className="hidden sm:flex items-center gap-7 text-sm">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`transition-colors ${
                pathname === link.href ? "text-cobalt" : "text-muted hover:text-foreground"
              }`}
            >
              {link.label}
            </Link>
          ))}
          {user && (
            <Link
              href="/messages"
              className={`transition-colors ${
                pathname === "/messages" ? "text-cobalt" : "text-muted hover:text-foreground"
              }`}
            >
              {t.nav.messages}
            </Link>
          )}
          {user && (
            <Link
              href="/profile"
              className={`transition-colors ${
                pathname === "/profile" ? "text-cobalt" : "text-muted hover:text-foreground"
              }`}
            >
              {t.nav.profile}
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-3 sm:gap-4">
          <div className="hidden sm:block">
            <LanguageSwitcher />
          </div>

          {!loading && !user && (
            <>
              <Link href="/login" className="hidden sm:inline text-sm text-muted hover:text-foreground transition-colors">
                {t.nav.login}
              </Link>
              <Link
                href="/register"
                className="hidden sm:inline-block border border-border-strong px-4 py-1.5 text-sm font-medium hover:bg-border-strong hover:text-surface transition-colors"
              >
                {t.nav.signup}
              </Link>
            </>
          )}
          {!loading && user && (
            <div className="relative hidden sm:block">
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 border border-border px-3 py-1.5 text-sm hover:border-border-strong transition-colors"
              >
                <span className="stamp-ring flex h-6 w-6 items-center justify-center text-xs font-display italic">
                  {user.displayName.charAt(0).toUpperCase()}
                </span>
                <span>{user.displayName}</span>
              </button>
              {menuOpen && (
                <div className="absolute right-0 rtl:right-auto rtl:left-0 mt-2 w-44 bg-surface-raised border border-border-strong py-1 shadow-[3px_3px_0_var(--border-strong)]">
                  <button
                    onClick={handleLogout}
                    className="block w-full text-left rtl:text-right px-4 py-2 text-sm text-brick hover:bg-background"
                  >
                    {t.nav.logout}
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="sm:hidden flex h-8 w-8 items-center justify-center border border-border-strong"
            aria-label="Toggle menu"
          >
            <span className="text-sm">{mobileOpen ? "✕" : "☰"}</span>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="sm:hidden border-t border-border-strong bg-surface px-5 py-4 flex flex-col gap-4 text-sm">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} onClick={() => setMobileOpen(false)} className="text-foreground">
              {link.label}
            </Link>
          ))}
          {user ? (
            <>
              <Link href="/messages" onClick={() => setMobileOpen(false)} className="text-foreground">
                {t.nav.messages}
              </Link>
              <Link href="/profile" onClick={() => setMobileOpen(false)} className="text-foreground">
                {t.nav.profile}
              </Link>
              <button onClick={handleLogout} className="text-left text-brick">
                {t.nav.logout}
              </button>
            </>
          ) : (
            <>
              <Link href="/login" onClick={() => setMobileOpen(false)} className="text-foreground">
                {t.nav.login}
              </Link>
              <Link href="/register" onClick={() => setMobileOpen(false)} className="text-cobalt font-medium">
                {t.nav.signup}
              </Link>
            </>
          )}
          <div className="pt-2 border-t border-border">
            <LanguageSwitcher />
          </div>
        </div>
      )}
    </header>
  );
}
