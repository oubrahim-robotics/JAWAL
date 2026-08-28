import { prisma } from "@/lib/prisma";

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
    { label: "Pending guides", value: pendingGuides },
    { label: "Approved guides", value: approvedGuides },
    { label: "Pending stays", value: pendingStays },
    { label: "Approved stays", value: approvedStays },
    { label: "Tourists", value: totalUsers },
    { label: "Hosts", value: totalHosts },
    { label: "Trip plans generated", value: totalTripPlans },
  ];

  return (
    <main className="px-8 py-10 flex flex-col gap-6">
      <h1 className="font-display text-2xl">Overview</h1>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 max-w-2xl">
        {stats.map((s) => (
          <div key={s.label} className="border border-border-strong bg-surface p-5">
            <p className="text-3xl font-display">{s.value}</p>
            <p className="text-xs text-muted mt-1">{s.label}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
