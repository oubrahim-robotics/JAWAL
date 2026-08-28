"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ReactNode, useState } from "react";
import { ArrowLeftToLine, ArrowRightFromLine, House, LogOut, type LucideIcon } from "lucide-react";

type Stat = { label: string; value: string | number; change?: string };
type NavItem = { id: string; label: string; icon: LucideIcon };

export function MiniChart({ values }: { values: number[] }) {
  const data = values.length > 1 ? values : [0, ...(values.length ? values : [0])];
  const max = Math.max(...data, 1);
  const points = data.map((v, i) => `${(i / (data.length - 1)) * 100},${72 - (v / max) * 58}`).join(" ");
  return (
    <svg viewBox="0 0 100 78" preserveAspectRatio="none" className="h-44 w-full overflow-visible" aria-hidden="true">
      <defs><linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--cobalt)" stopOpacity=".28"/><stop offset="1" stopColor="var(--cobalt)" stopOpacity="0"/></linearGradient></defs>
      {[18,36,54,72].map(y => <line key={y} x1="0" x2="100" y1={y} y2={y} stroke="var(--border)" strokeWidth=".35" />)}
      <motion.polygon initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .8 }} points={`0,78 ${points} 100,78`} fill="url(#chartFill)" />
      <motion.polyline initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, ease: "easeOut" }} points={points} fill="none" stroke="var(--cobalt)" strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export default function DashboardShell({ title, subtitle, stats, nav, active, onNavigate, onLogout, children }: {
  title: string; subtitle: string; stats: Stat[]; nav: NavItem[]; active: string;
  onNavigate: (id: string) => void; onLogout: () => void; children: ReactNode;
}) {
  const [open, setOpen] = useState(true);
  return (
    <main className="flex min-h-[calc(100svh-72px)] bg-background">
      <motion.aside animate={{ width: open ? 256 : 82 }} transition={{ type: "spring", stiffness: 280, damping: 28 }} className="sticky top-[72px] hidden h-[calc(100svh-72px)] shrink-0 overflow-hidden border-r border-border bg-foreground text-surface lg:flex lg:flex-col">
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-5">
          {open && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-display text-xl italic">Workspace</motion.span>}
          <button onClick={() => setOpen(v => !v)} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 hover:bg-white/10" aria-label={open ? "Close sidebar" : "Open sidebar"}>{open ? <ArrowLeftToLine size={18}/> : <ArrowRightFromLine size={18}/>}</button>
        </div>
        <nav className="flex flex-1 flex-col gap-2 p-3 pt-6">
          {nav.map(item => <button key={item.id} onClick={() => onNavigate(item.id)} className={`flex h-12 items-center gap-4 rounded-xl px-4 text-left text-sm transition-colors ${active === item.id ? "bg-cobalt text-white" : "text-white/60 hover:bg-white/10 hover:text-white"}`}><item.icon size={19} className="shrink-0"/>{open && <span className="whitespace-nowrap">{item.label}</span>}</button>)}
        </nav>
        <div className="border-t border-white/10 p-3">
          <Link href="/" className="flex h-11 items-center gap-4 rounded-xl px-4 text-sm text-white/60 hover:bg-white/10"><House size={18}/>{open && "Back to Jowal"}</Link>
          <button onClick={onLogout} className="flex h-11 w-full items-center gap-4 rounded-xl px-4 text-sm text-red-300 hover:bg-white/10"><LogOut size={18}/>{open && "Log out"}</button>
        </div>
      </motion.aside>
      <section className="min-w-0 flex-1 p-5 md:p-8 xl:p-12">
        <div className="mx-auto max-w-[1280px]">
          <motion.header initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-8 flex flex-col justify-between gap-4 border-b border-border pb-7 md:flex-row md:items-end">
            <div><p className="eyebrow mb-1 text-sm text-cobalt">Dashboard</p><h1 className="font-display text-4xl lg:text-5xl">{title}</h1><p className="mt-2 text-sm text-muted">{subtitle}</p></div>
            <div className="flex gap-2 lg:hidden">{nav.map(item => <button key={item.id} onClick={() => onNavigate(item.id)} className={`rounded-full px-4 py-2 text-sm ${active === item.id ? "bg-foreground text-surface" : "border border-border"}`}>{item.label}</button>)}</div>
          </motion.header>
          <div className="mb-8 grid grid-cols-2 gap-3 xl:grid-cols-4">
            {stats.map((stat, i) => <motion.div key={stat.label} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .07 }} className="panel-raised p-5"><p className="text-xs uppercase tracking-wider text-muted">{stat.label}</p><div className="mt-3 flex items-end justify-between gap-2"><strong className="font-display text-3xl font-normal">{stat.value}</strong>{stat.change && <span className="text-xs text-saffron">{stat.change}</span>}</div></motion.div>)}
          </div>
          <motion.div key={active} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .35 }}>{children}</motion.div>
        </div>
      </section>
    </main>
  );
}
