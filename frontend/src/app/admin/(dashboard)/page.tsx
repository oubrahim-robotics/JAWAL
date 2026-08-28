import { prisma } from "@/lib/prisma";
import { MiniChart } from "@/components/DashboardShell";
import { Building2, CircleCheckBig, Clock3, MapPinned, Route, UsersRound } from "lucide-react";

export default async function AdminOverviewPage() {
  const [
    pendingGuides,
    approvedGuides,
    pendingStays,
    approvedStays,
    totalUsers,
    totalHosts,
    totalTripPlans,
  ] = await Promise.all([
    prisma.guide.count({ where: { status: "PENDING" } }),
    prisma.guide.count({ where: { status: "APPROVED" } }),
    prisma.stay.count({ where: { status: "PENDING" } }),
    prisma.stay.count({ where: { status: "APPROVED" } }),
    prisma.user.count(),
    prisma.host.count(),
    prisma.tripPlan.count(),
  ]);

  const stats = [
    { label: "Tourists", value: totalUsers, icon: UsersRound },
    { label: "Hosts", value: totalHosts, icon: Building2 },
    { label: "Approved guides", value: approvedGuides, icon: CircleCheckBig },
    { label: "Pending approvals", value: pendingGuides + pendingStays, icon: Clock3 },
  ];

  const since = new Date(); since.setMonth(since.getMonth() - 5, 1); since.setHours(0, 0, 0, 0);
  const [newUsers, newGuides, newStays] = await Promise.all([
    prisma.user.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true } }),
    prisma.guide.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true } }),
    prisma.stay.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true } }),
  ]);
  const monthly = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(); date.setMonth(date.getMonth() - (5 - index), 1); date.setHours(0,0,0,0);
    const next = new Date(date); next.setMonth(next.getMonth() + 1);
    const count = (rows: { createdAt: Date }[]) => rows.filter(row => row.createdAt >= date && row.createdAt < next).length;
    return count(newUsers) + count(newGuides) + count(newStays);
  });

  return (
    <main className="p-5 md:p-8 xl:p-12">
      <div className="mx-auto max-w-[1280px]">
      <header className="mb-8 border-b border-border pb-7"><p className="eyebrow text-sm text-cobalt">Administration</p><h1 className="mt-1 font-display text-4xl lg:text-5xl">Platform overview</h1><p className="mt-2 text-sm text-muted">Live operational data across the Jowal platform.</p></header>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="panel-raised p-5">
            <s.icon size={19} className="mb-5 text-cobalt"/><p className="text-3xl font-display">{s.value}</p><p className="text-xs text-muted mt-1">{s.label}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_.6fr]">
        <section className="panel-raised p-6"><div className="flex items-center justify-between"><div><h2 className="font-display text-xl">Platform growth</h2><p className="text-xs text-muted">New tourists, guides and stays over six months</p></div><Route className="text-cobalt" size={22}/></div><MiniChart values={monthly}/></section>
        <section className="panel-raised p-6"><div className="flex items-center gap-3"><MapPinned className="text-saffron"/><h2 className="font-display text-xl">Marketplace</h2></div><div className="mt-7 space-y-5"><div><div className="flex justify-between text-sm"><span>Approved stays</span><strong>{approvedStays}</strong></div><div className="mt-2 h-2 bg-border"><div className="h-full bg-saffron" style={{ width: `${approvedStays + pendingStays ? approvedStays / (approvedStays + pendingStays) * 100 : 0}%` }}/></div></div><div><div className="flex justify-between text-sm"><span>Trip plans</span><strong>{totalTripPlans}</strong></div></div></div></section>
      </div>
      </div>
    </main>
  );
}
