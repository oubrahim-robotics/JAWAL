import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerDictionary } from "@/i18n/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export default async function MessagesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/messages");

  const { dict: t } = await getServerDictionary();

  const [guideConversations, stayConversations, serviceConversations] = await Promise.all([
    prisma.conversation.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      include: {
        guide: { select: { id: true, displayName: true } },
        messages: { orderBy: { createdAt: "desc" }, take: 1 },
      },
    }),
    prisma.stayConversation.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      include: {
        stay: { select: { id: true, title: true } },
        messages: { orderBy: { createdAt: "desc" }, take: 1 },
      },
    }),
    prisma.serviceConversation.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      include: {
        service: { select: { id: true, title: true } },
        messages: { orderBy: { createdAt: "desc" }, take: 1 },
      },
    }),
  ]);

  const empty = guideConversations.length === 0 && stayConversations.length === 0 && serviceConversations.length === 0;

  return (
    <main className="flex-1 flex flex-col items-center px-5 py-14 gap-8 zellige-pattern">
      <h1 className="font-display text-2xl">{t.messaging.inboxHeading}</h1>

      {empty ? (
        <p className="text-sm text-muted">{t.messaging.noConversations}</p>
      ) : (
        <div className="w-full max-w-xl flex flex-col gap-8">
          {guideConversations.length > 0 && (
            <div>
              <p className="eyebrow text-cobalt text-sm mb-3">{t.nav.guides}</p>
              <div className="border-t border-border-strong">
                {guideConversations.map((c) => (
                  <Link
                    key={c.id}
                    href={`/messages/${c.id}`}
                    className="flex items-center justify-between border-b border-border py-3.5 hover:bg-surface-raised transition-colors"
                  >
                    <div>
                      <p className="font-display text-sm">{c.guide.displayName}</p>
                      {c.messages[0] && <p className="text-xs text-muted line-clamp-1">{c.messages[0].body}</p>}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {stayConversations.length > 0 && (
            <div>
              <p className="eyebrow text-cobalt text-sm mb-3">{t.nav.stays}</p>
              <div className="border-t border-border-strong">
                {stayConversations.map((c) => (
                  <Link
                    key={c.id}
                    href={`/stay-messages/${c.id}`}
                    className="flex items-center justify-between border-b border-border py-3.5 hover:bg-surface-raised transition-colors"
                  >
                    <div>
                      <p className="font-display text-sm">{c.stay.title}</p>
                      {c.messages[0] && <p className="text-xs text-muted line-clamp-1">{c.messages[0].body}</p>}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {serviceConversations.length > 0 && (
            <div>
              <p className="eyebrow text-cobalt text-sm mb-3">{t.nav.services}</p>
              <div className="border-t border-border-strong">
                {serviceConversations.map((c) => (
                  <Link
                    key={c.id}
                    href={`/service-messages/${c.id}`}
                    className="flex items-center justify-between border-b border-border py-3.5 hover:bg-surface-raised transition-colors"
                  >
                    <div>
                      <p className="font-display text-sm">{c.service.title}</p>
                      {c.messages[0] && <p className="text-xs text-muted line-clamp-1">{c.messages[0].body}</p>}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </main>
  );
}
