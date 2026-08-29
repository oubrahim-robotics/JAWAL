"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Logo from "./Logo";
import LanguageSwitcher from "./LanguageSwitcher";
import { useAuth } from "./AuthProvider";
import { useLocale } from "./LocaleProvider";
import { fetchCurrentGuide, logoutGuide } from "@/lib/guideApi";
import type { GuideProfile } from "@/lib/types";
import { Menu, Phone, X } from "lucide-react";

const EMERGENCY_NUMBER = "0703285402";

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const { dict: t } = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [guide, setGuide] = useState<GuideProfile | null>(null);
  const [guideLoading, setGuideLoading] = useState(!user);

  useEffect(() => {
    if (user) return;
    fetchCurrentGuide().then(setGuide).catch(() => setGuide(null)).finally(() => setGuideLoading(false));
  }, [user]);

  const NAV_LINKS = [
    { href: "/", label: t.nav.home },
    { href: "/demo", label: t.nav.demo },
    { href: "/about", label: t.nav.about },
    { href: "/scan", label: t.nav.scan },
    { href: "/plan", label: t.nav.plan },
    { href: "/guides", label: t.nav.guides },
    { href: "/stays", label: t.nav.stays },
    { href: "/services", label: t.nav.services },
  ];

  async function handleLogout() {
    await logout();
    setMenuOpen(false);
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  }

  async function handleGuideLogout() {
    await logoutGuide();
    setGuide(null);
    setMenuOpen(false);
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface/95 backdrop-blur-xl">
      <div className="app-container flex h-[72px] items-center justify-between">
        <Link href="/" onClick={() => setMobileOpen(false)}>
          <Logo />
        </Link>

        <nav className="hidden lg:flex items-center gap-1 rounded-full border border-border bg-background/60 p-1 text-sm">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-full px-3.5 py-2 transition-all ${
                pathname === link.href ? "bg-foreground text-surface" : "text-muted hover:bg-surface-raised hover:text-foreground"
              }`}
            >
              {link.label}
            </Link>
          ))}
          {user && (
            <Link
              href="/messages"
              className={`rounded-full px-3.5 py-2 transition-all ${
                pathname === "/messages" ? "bg-foreground text-surface" : "text-muted hover:bg-surface-raised hover:text-foreground"
              }`}
            >
              {t.nav.messages}
            </Link>
          )}
          {user && (
            <Link
              href="/profile"
              className={`rounded-full px-3.5 py-2 transition-all ${
                pathname === "/profile" ? "bg-foreground text-surface" : "text-muted hover:bg-surface-raised hover:text-foreground"
              }`}
            >
              {t.nav.profile}
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-3 sm:gap-4">
          <a
            href={`tel:${EMERGENCY_NUMBER}`}
            className="flex items-center gap-1.5 rounded-full bg-saffron px-3 py-1.5 text-xs font-medium text-white hover:bg-saffron-light transition-colors sm:px-4 sm:py-2 sm:text-sm"
          >
            <Phone size={14} className="shrink-0" />
            <span className="hidden sm:inline">{t.nav.emergency}</span>
          </a>

          <div className="hidden md:block">
            <LanguageSwitcher />
          </div>

          {!loading && !guideLoading && !user && !guide && (
            <>
              <Link href="/login" className="hidden md:inline text-sm text-muted hover:text-foreground transition-colors">
                {t.nav.login}
              </Link>
              <Link
                href="/register"
                className="hidden md:inline-block rounded-full bg-cobalt px-5 py-2.5 text-sm font-medium text-white hover:bg-cobalt-light transition-colors"
              >
                {t.nav.signup}
              </Link>
            </>
          )}
          {!loading && user && (
            <div className="relative hidden md:block">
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
          {!user && !guideLoading && guide && (
            <div className="relative hidden md:block">
              <button onClick={() => setMenuOpen(v => !v)} className="flex items-center gap-2 rounded-full border border-border px-3 py-2 text-sm hover:border-border-strong">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-saffron text-xs text-white">{guide.displayName.charAt(0).toUpperCase()}</span>
                <span>{guide.displayName}</span>
              </button>
              {menuOpen && <div className="absolute right-0 mt-2 w-52 border border-border bg-surface-raised p-2 shadow-xl">
                <Link href="/guide/dashboard" onClick={() => setMenuOpen(false)} className="block px-3 py-2 text-sm hover:bg-background">Dashboard</Link>
                <button onClick={handleGuideLogout} className="block w-full px-3 py-2 text-left text-sm text-brick hover:bg-background">{t.nav.logout}</button>
              </div>}
            </div>
          )}

          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden flex h-10 w-10 items-center justify-center rounded-full border border-border"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={18}/> : <Menu size={19}/>} 
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-border bg-surface px-5 py-5 grid grid-cols-2 gap-2 text-sm shadow-xl">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} onClick={() => setMobileOpen(false)} className="rounded-xl bg-background px-4 py-3 text-foreground">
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
          ) : guide ? (
            <>
              <Link href="/guide/dashboard" onClick={() => setMobileOpen(false)} className="rounded-xl bg-background px-4 py-3">{guide.displayName} · Dashboard</Link>
              <button onClick={handleGuideLogout} className="rounded-xl bg-background px-4 py-3 text-left text-brick">{t.nav.logout}</button>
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
          <div className="col-span-2 pt-3 border-t border-border">
            <LanguageSwitcher />
          </div>
        </div>
      )}
    </header>
  );
}
