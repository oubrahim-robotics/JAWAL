import { notFound, redirect } from "next/navigation";
import ChatThread from "@/components/ChatThread";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export default async function MessageThreadPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/messages");

  const { id } = await params;
  const conversation = await prisma.conversation.findUnique({
    where: { id },
    include: { guide: { select: { displayName: true } } },
  });

  if (!conversation || conversation.userId !== user.id) {
    notFound();
  }

  return (
    <ChatThread kind="guide" conversationId={id} otherPartyName={conversation.guide.displayName} backHref="/messages" />
  );
}
