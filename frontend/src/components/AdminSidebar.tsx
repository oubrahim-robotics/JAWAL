"use client";

import { motion } from "framer-motion";
import { CircleUserRound, House, LogOut, MapPinned, Menu, PanelLeftClose, ShieldCheck, UsersRound } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

const items = [{ href: "/admin", label: "Overview", icon: House }, { href: "/admin/users", label: "Users", icon: CircleUserRound }, { href: "/admin/guides", label: "Guides", icon: UsersRound }, { href: "/admin/stays", label: "Stays", icon: MapPinned }];

export default function AdminSidebar() {
  const pathname = usePathname(); const router = useRouter(); const [open, setOpen] = useState(true);
  async function logout() { await fetch("/api/admin-auth/logout", { method: "POST" }); router.push("/admin/login"); router.refresh(); }
  return <motion.aside animate={{ width: open ? 250 : 82 }} className="sticky top-[72px] hidden h-[calc(100svh-72px)] shrink-0 overflow-hidden bg-foreground text-white lg:flex lg:flex-col">
    <div className="flex h-20 items-center justify-between border-b border-white/10 px-5">{open && <span className="flex items-center gap-3 font-display text-xl"><ShieldCheck size={22} className="text-red-300"/>Admin</span>}<button onClick={() => setOpen(v => !v)} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20">{open ? <PanelLeftClose size={18}/> : <Menu size={18}/>}</button></div>
    <nav className="flex flex-1 flex-col gap-2 p-3 pt-6">{items.map(item => <Link key={item.href} href={item.href} className={`flex h-12 items-center gap-4 rounded-xl px-4 text-sm ${pathname === item.href ? "bg-cobalt text-white" : "text-white/60 hover:bg-white/10 hover:text-white"}`}><item.icon size={19} className="shrink-0"/>{open && item.label}</Link>)}</nav>
    <div className="border-t border-white/10 p-3"><button onClick={logout} className="flex h-12 w-full items-center gap-4 rounded-xl px-4 text-sm text-red-300 hover:bg-white/10"><LogOut size={19}/>{open && "Log out"}</button></div>
  </motion.aside>;
}
