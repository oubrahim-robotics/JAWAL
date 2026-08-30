"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import Logo from "./Logo";
import LanguageSwitcher from "./LanguageSwitcher";
import { useAuth } from "./AuthProvider";
import { useLocale } from "./LocaleProvider";
import { fetchCurrentGuide, logoutGuide } from "@/lib/guideApi";
import { fetchCurrentHost, logoutHost } from "@/lib/stayApi";
import { fetchCurrentProvider, logoutProvider } from "@/lib/providerApi";
import {
  BedDouble,
  Compass,
  Home,
  Info,
  LogIn,
  LogOut,
  Map,
  Menu,
  MessageCircleMore,
  Phone,
  ScanLine,
  Sparkles,
  UserPlus,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";

const EMERGENCY_NUMBER = "0703285402";

type OtherAccountKind = "guide" | "host" | "provider";
interface OtherAccount {
  kind: OtherAccountKind;
  displayName: string;
  dashboardHref: string;
}

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const { dict: t } = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [otherAccount, setOtherAccount] = useState<OtherAccount | null>(null);
  const [otherAccountLoading, setOtherAccountLoading] = useState(!user);

  useEffect(() => {
    if (user) return;
    Promise.all([fetchCurrentGuide(), fetchCurrentHost(), fetchCurrentProvider()])
      .then(([g, h, p]) => {
        if (g) setOtherAccount({ kind: "guide", displayName: g.displayName, dashboardHref: "/guide/dashboard" });
        else if (h) setOtherAccount({ kind: "host", displayName: h.displayName, dashboardHref: "/host/dashboard" });
        else if (p) setOtherAccount({ kind: "provider", displayName: p.displayName, dashboardHref: "/provider/dashboard" });
        else setOtherAccount(null);
      })
      .catch(() => setOtherAccount(null))
      .finally(() => setOtherAccountLoading(false));
  }, [user]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    setMounted(true);
  }, []);

  const NAV_TOUR_TOKEN: Record<string, string> = {
    "/scan": "nav-scan",
    "/plan": "nav-plan",
    "/guides": "nav-guides",
    "/stays": "nav-stays",
    "/services": "nav-services",
  };

  const NAV_LINKS: { href: string; label: string; icon: LucideIcon }[] = [
    { href: "/", label: t.nav.home, icon: Home },
    { href: "/demo", label: t.nav.demo, icon: Sparkles },
    { href: "/about", label: t.nav.about, icon: Info },
    { href: "/scan", label: t.nav.scan, icon: ScanLine },
    { href: "/plan", label: t.nav.plan, icon: Map },
    { href: "/guides", label: t.nav.guides, icon: Compass },
    { href: "/stays", label: t.nav.stays, icon: BedDouble },
    { href: "/services", label: t.nav.services, icon: Wrench },
  ];

  async function handleLogout() {
    await logout();
    setMenuOpen(false);
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  }

  async function handleOtherLogout() {
    if (!otherAccount) return;
    if (otherAccount.kind === "guide") await logoutGuide();
    else if (otherAccount.kind === "host") await logoutHost();
    else await logoutProvider();
    setOtherAccount(null);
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
              data-tour={NAV_TOUR_TOKEN[link.href]}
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
            className="hidden items-center gap-1.5 rounded-full bg-saffron px-4 py-2 text-sm font-medium text-white hover:bg-saffron-light transition-colors sm:flex"
          >
            <Phone size={14} className="shrink-0" />
            {t.nav.emergency}
          </a>

          <span data-tour="nav-lang">
            <LanguageSwitcher />
          </span>

          {!loading && !otherAccountLoading && !user && !otherAccount && (
            <>
              <Link href="/login" className="hidden md:inline text-sm text-muted hover:text-foreground transition-colors">
                {t.nav.login}
              </Link>
              <Link
                href="/register"
                data-tour="nav-account"
                className="hidden md:inline-block rounded-full bg-cobalt px-5 py-2.5 text-sm font-medium text-white hover:bg-cobalt-light transition-colors"
              >
                {t.nav.signup}
              </Link>
            </>
          )}
          {!loading && user && (
            <div className="relative hidden md:block" data-tour="nav-account">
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
          {!user && !otherAccountLoading && otherAccount && (
            <div className="relative hidden md:block">
              <button onClick={() => setMenuOpen(v => !v)} className="flex items-center gap-2 rounded-full border border-border px-3 py-2 text-sm hover:border-border-strong">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-saffron text-xs text-white">{otherAccount.displayName.charAt(0).toUpperCase()}</span>
                <span>{otherAccount.displayName}</span>
              </button>
              {menuOpen && <div className="absolute right-0 mt-2 w-52 border border-border bg-surface-raised p-2 shadow-xl">
                <Link href={otherAccount.dashboardHref} onClick={() => setMenuOpen(false)} className="block px-3 py-2 text-sm hover:bg-background">Dashboard</Link>
                <button onClick={handleOtherLogout} className="block w-full px-3 py-2 text-left text-sm text-brick hover:bg-background">{t.nav.logout}</button>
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

      {mounted && createPortal(
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-[90] bg-black/50 lg:hidden"
            />
            <motion.div
              key="drawer"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 left-0 z-[95] flex w-[85%] max-w-xs flex-col bg-surface shadow-2xl lg:hidden"
            >
              <div className="flex items-center justify-between border-b border-border px-5 py-4">
                <Logo />
                <button onClick={() => setMobileOpen(false)} className="icon-action" aria-label="Close menu">
                  <X size={18} />
                </button>
              </div>

              {user && (
                <Link
                  href="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 border-b border-border bg-background/60 px-5 py-4"
                >
                  <span className="stamp-ring flex h-10 w-10 shrink-0 items-center justify-center text-sm font-display italic">
                    {user.displayName.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{user.displayName}</p>
                    <p className="text-xs text-muted">{t.nav.profile}</p>
                  </div>
                </Link>
              )}
              {!user && otherAccount && (
                <Link
                  href={otherAccount.dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 border-b border-border bg-background/60 px-5 py-4"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-saffron text-sm text-white">
                    {otherAccount.displayName.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{otherAccount.displayName}</p>
                    <p className="text-xs text-muted">Dashboard</p>
                  </div>
                </Link>
              )}

              <nav className="flex-1 overflow-y-auto px-3 py-3">
                <a
                  href={`tel:${EMERGENCY_NUMBER}`}
                  className="mb-2 flex items-center gap-3 rounded-lg bg-saffron/10 px-3 py-2.5 text-sm font-medium text-saffron"
                >
                  <Phone size={18} className="shrink-0" />
                  {t.nav.emergency}
                </a>
                {NAV_LINKS.map((link) => {
                  const Icon = link.icon;
                  const active = pathname === link.href;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                        active ? "bg-cobalt/10 font-medium text-cobalt" : "text-foreground hover:bg-background"
                      }`}
                    >
                      <Icon size={18} className="shrink-0" />
                      {link.label}
                    </Link>
                  );
                })}
                {user && (
                  <Link
                    href="/messages"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                      pathname === "/messages" ? "bg-cobalt/10 font-medium text-cobalt" : "text-foreground hover:bg-background"
                    }`}
                  >
                    <MessageCircleMore size={18} className="shrink-0" />
                    {t.nav.messages}
                  </Link>
                )}
              </nav>

              <div className="border-t border-border px-5 py-4">
                <LanguageSwitcher />
                <div className="mt-4 flex flex-col gap-2">
                  {user ? (
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-brick hover:bg-background"
                    >
                      <LogOut size={17} />
                      {t.nav.logout}
                    </button>
                  ) : otherAccount ? (
                    <button
                      onClick={handleOtherLogout}
                      className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-brick hover:bg-background"
                    >
                      <LogOut size={17} />
                      {t.nav.logout}
                    </button>
                  ) : (
                    <>
                      <Link
                        href="/login"
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-2 rounded-lg border border-border px-3 py-2.5 text-sm text-foreground hover:border-border-strong"
                      >
                        <LogIn size={17} />
                        {t.nav.login}
                      </Link>
                      <Link
                        href="/register"
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-2 rounded-lg bg-cobalt px-3 py-2.5 text-sm font-medium text-white hover:bg-cobalt-light"
                      >
                        <UserPlus size={17} />
                        {t.nav.signup}
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>,
      document.body
      )}
    </header>
  );
}
