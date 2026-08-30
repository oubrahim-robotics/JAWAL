"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Camera, Compass, Home, Map, User } from "lucide-react";
import { useAuth } from "./AuthProvider";
import { useLocale } from "./LocaleProvider";

export default function BottomNav() {
  const { user } = useAuth();
  const { dict: t } = useLocale();
  const pathname = usePathname();

  const items = [
    { href: "/", label: t.nav.home, icon: Home, active: pathname === "/", tour: undefined as string | undefined },
    { href: "/scan", label: t.nav.scan, icon: Camera, active: pathname.startsWith("/scan"), tour: "nav-scan" },
    { href: "/plan", label: t.nav.plan, icon: Map, active: pathname.startsWith("/plan"), tour: "nav-plan" },
    {
      href: "/guides",
      label: t.nav.guides,
      icon: Compass,
      active: ["/guides", "/stays", "/services"].some((p) => pathname.startsWith(p)),
      tour: "nav-guides nav-stays nav-services",
    },
    user
      ? { href: "/profile", label: t.nav.profile, icon: User, active: pathname.startsWith("/profile"), tour: "nav-account" }
      : { href: "/login", label: t.nav.login, icon: User, active: pathname.startsWith("/login") || pathname.startsWith("/register"), tour: "nav-account" },
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 backdrop-blur-xl pb-[env(safe-area-inset-bottom)] lg:hidden">
      <div className="grid grid-cols-5">
        {items.map(({ href, label, icon: Icon, active, tour }) => (
          <Link
            key={href}
            href={href}
            data-tour={tour}
            className={`flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium transition-colors ${
              active ? "text-cobalt" : "text-muted"
            }`}
          >
            <Icon size={21} strokeWidth={active ? 2.4 : 2} />
            <span className="max-w-full truncate px-1">{label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
