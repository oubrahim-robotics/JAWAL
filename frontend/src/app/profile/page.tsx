import { redirect } from "next/navigation";
import { getServerDictionary } from "@/i18n/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { levelForXp } from "@/lib/xp";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/profile");

  const { dict: t } = await getServerDictionary();

  const scans = await prisma.scanRecord.findMany({
    where: { userId: user.id },
    orderBy: { scannedAt: "desc" },
    take: 30,
  });

  const tripPlans = await prisma.tripPlan.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  const { level, progress, nextLevelXp } = levelForXp(user.xp);

  return (
    <main className="flex-1 flex flex-col items-center px-5 py-14 gap-10 zellige-pattern">
      <section className="w-full max-w-2xl flex flex-col items-center gap-3 text-center">
        <div className="stamp-ring flex h-20 w-20 items-center justify-center font-display italic text-3xl">
          {user.displayName.charAt(0).toUpperCase()}
        </div>
        <h1 className="font-display text-2xl">{user.displayName}</h1>
        <p className="text-sm text-muted">{user.email}</p>
      </section>

      <section className="w-full max-w-2xl border border-border-strong bg-surface p-6">
        <div className="flex items-center justify-between text-sm mb-3">
          <span className="font-display italic">
            {t.profile.level} {level}
          </span>
          <span className="text-muted">
            {user.xp} / {nextLevelXp} XP
          </span>
        </div>
        <div className="h-[3px] w-full bg-border overflow-hidden">
          <div className="h-full bg-cobalt" style={{ width: `${Math.round(progress * 100)}%` }} />
        </div>
      </section>

      <section className="w-full max-w-2xl">
        <p className="eyebrow text-cobalt text-sm mb-4">
          {t.profile.badgesHeading} ({user.badges.length})
        </p>
        {user.badges.length === 0 ? (
          <p className="text-sm text-muted">{t.profile.noBadges}</p>
        ) : (
          <div className="flex flex-wrap gap-4">
            {user.badges.map((badge) => (
              <div key={badge} className="flex flex-col items-center gap-2 w-20 text-center">
                <span className="stamp-ring-saffron flex h-16 w-16 items-center justify-center text-saffron text-lg">
                  ✦
                </span>
                <span className="text-xs leading-tight">{badge}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="w-full max-w-2xl">
        <p className="eyebrow text-cobalt text-sm mb-4">{t.profile.scanHistoryHeading}</p>
        {scans.length === 0 ? (
          <p className="text-sm text-muted">{t.profile.noScans}</p>
        ) : (
          <div className="border-t border-border-strong">
            {scans.map((scan) => (
              <div
                key={scan.id}
                className="flex items-center justify-between border-b border-border py-3.5"
              >
                <div>
                  <p className="font-display text-sm">{scan.landmarkName}</p>
                  <p className="text-xs text-muted">
                    {scan.scanType}-Scan · {scan.language} · {scan.source}
                  </p>
                </div>
                <span className="text-sm text-saffron font-medium shrink-0">+{scan.xpAwarded} XP</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="w-full max-w-2xl">
        <p className="eyebrow text-cobalt text-sm mb-4">{t.profile.myTripsHeading}</p>
        {tripPlans.length === 0 ? (
          <p className="text-sm text-muted">{t.profile.noTrips}</p>
        ) : (
          <div className="border-t border-border-strong">
            {tripPlans.map((trip) => (
              <div
                key={trip.id}
                className="flex items-center justify-between border-b border-border py-3.5"
              >
                <div>
                  <p className="font-display text-sm">{trip.destination}</p>
                  <p className="text-xs text-muted">
                    {trip.days} {t.planner.dayLabel.toLowerCase()} · {trip.language}
                  </p>
                </div>
                <span className="text-sm text-saffron font-medium shrink-0">
                  {trip.totalEstimatedCost} {trip.currency}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
