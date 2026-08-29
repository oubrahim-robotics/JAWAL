import Link from "next/link";
import { redirect } from "next/navigation";
import { BedDouble, ChevronRight, Compass, MessageCircleMore, Search, Wrench, type LucideIcon } from "lucide-react";
import { getServerDictionary } from "@/i18n/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

const ACTIVE_WINDOW_MS = 5 * 60 * 1000;

export default async function MessagesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/messages");
  const { dict: t } = await getServerDictionary();
  const [{ now }] = await prisma.$queryRaw<Array<{ now: Date }>>`SELECT NOW() AS now`;
  const [guides, stays, services] = await Promise.all([
    prisma.conversation.findMany({ where:{userId:user.id}, orderBy:{createdAt:"desc"}, include:{guide:{select:{displayName:true,photoUrl:true}},messages:{orderBy:{createdAt:"desc"},take:1}} }),
    prisma.stayConversation.findMany({ where:{userId:user.id}, orderBy:{createdAt:"desc"}, include:{stay:{select:{title:true,host:{select:{displayName:true,photoUrl:true}}}},messages:{orderBy:{createdAt:"desc"},take:1}} }),
    prisma.serviceConversation.findMany({ where:{userId:user.id}, orderBy:{createdAt:"desc"}, include:{service:{select:{title:true,provider:{select:{displayName:true,photoUrl:true}}}},messages:{orderBy:{createdAt:"desc"},take:1}} }),
  ]);
  const conversations = [
    ...guides.map(c=>({id:c.id,href:`/messages/${c.id}`,name:c.guide.displayName,context:t.nav.guides,photo:c.guide.photoUrl,icon:Compass,last:c.messages[0]??null,otherType:"guide"})),
    ...stays.map(c=>({id:c.id,href:`/stay-messages/${c.id}`,name:c.stay.host.displayName,context:c.stay.title,photo:c.stay.host.photoUrl,icon:BedDouble,last:c.messages[0]??null,otherType:"host"})),
    ...services.map(c=>({id:c.id,href:`/service-messages/${c.id}`,name:c.service.provider.displayName,context:c.service.title,photo:c.service.provider.photoUrl,icon:Wrench,last:c.messages[0]??null,otherType:"provider"})),
  ].sort((a,b)=>(b.last?.createdAt.getTime()??0)-(a.last?.createdAt.getTime()??0));
  const categories: Array<[string, number, LucideIcon]> = [[t.nav.guides,guides.length,Compass],[t.nav.stays,stays.length,BedDouble],[t.nav.services,services.length,Wrench]];
  const isActive = (conversation: (typeof conversations)[number]) => !!conversation.last && conversation.last.senderType === conversation.otherType && now.getTime() - conversation.last.createdAt.getTime() < ACTIVE_WINDOW_MS;

  return <main className="flex-1 bg-background py-10 lg:py-14"><div className="app-container">
    <header className="mb-8 flex flex-col justify-between gap-6 border-b border-border pb-8 md:flex-row md:items-end"><div><span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-cobalt text-white"><MessageCircleMore size={21}/></span><h1 className="font-display text-4xl lg:text-5xl">{t.messaging.inboxHeading}</h1><p className="mt-2 max-w-xl text-sm text-muted">{t.messaging.inboxSubtitle}</p></div><div className="flex gap-3"><div className="border border-border bg-surface px-4 py-3 text-center"><strong className="block font-display text-xl">{conversations.length}</strong><span className="text-[10px] uppercase tracking-wider text-muted">{t.messaging.allConversations}</span></div><div className="border border-border bg-surface px-4 py-3 text-center"><strong className="block font-display text-xl text-emerald-600">{conversations.filter(c=>isActive(c)).length}</strong><span className="text-[10px] uppercase tracking-wider text-muted">{t.messaging.online}</span></div></div></header>
    <div className="grid gap-7 lg:grid-cols-[280px_1fr]"><aside className="h-fit border border-border bg-surface p-5"><p className="mb-4 text-xs font-semibold uppercase tracking-[.16em] text-muted">{t.messaging.allConversations}</p><div className="space-y-2">{categories.map(([label,count,Icon])=><div key={String(label)} className="flex items-center gap-3 px-3 py-2.5 text-sm"><Icon size={17} className="text-cobalt"/><span>{String(label)}</span><span className="ml-auto rounded-full bg-background px-2 py-0.5 text-xs text-muted">{String(count)}</span></div>)}</div><label className="mt-5 flex items-center gap-2 border border-border bg-background px-3"><Search size={15} className="text-muted"/><input readOnly placeholder={t.messaging.typePlaceholder} className="h-10 w-full bg-transparent text-xs outline-none"/></label></aside>
    <section className="overflow-hidden border border-border bg-surface">{conversations.length===0?<div className="flex min-h-80 flex-col items-center justify-center p-10 text-center"><MessageCircleMore size={35} className="mb-4 text-muted"/><p className="font-display text-xl">{t.messaging.noConversations}</p></div>:conversations.map(c=>{const active=!!isActive(c);const Icon=c.icon;return <Link key={c.id} href={c.href} className="group flex items-center gap-4 border-b border-border p-4 transition hover:bg-background last:border-0 md:p-5"><div className="relative shrink-0">{c.photo?<span className="block h-14 w-14 rounded-full bg-cover bg-center" style={{backgroundImage:`url(${c.photo})`}}/>:<span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#eee7d9] text-cobalt"><Icon size={22}/></span>}<span className={`absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-surface ${active?"bg-emerald-500":"bg-slate-400"}`}/></div><div className="min-w-0 flex-1"><div className="flex items-center gap-2"><h2 className="truncate font-display text-lg">{c.name}</h2><span className={`text-[10px] font-semibold uppercase tracking-wide ${active?"text-emerald-600":"text-muted"}`}>{active?t.messaging.online:t.messaging.offline}</span>{c.last&&c.last.senderType===c.otherType&&<span className="h-2 w-2 rounded-full bg-cobalt"/>}</div><p className="truncate text-xs text-cobalt">{c.context}</p><p className={`mt-1 truncate text-sm ${c.last?.senderType===c.otherType?"font-medium text-foreground":"text-muted"}`}>{c.last?.body??t.messaging.noConversations}</p></div><div className="hidden shrink-0 flex-col items-end gap-2 sm:flex">{c.last&&<time className="text-[11px] text-muted">{new Intl.DateTimeFormat(undefined,{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"}).format(c.last.createdAt)}</time>}<ChevronRight size={18} className="text-muted transition group-hover:translate-x-1 group-hover:text-cobalt"/></div></Link>})}</section></div>
  </div></main>;
}
