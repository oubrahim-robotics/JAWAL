import { notFound, redirect } from "next/navigation";
import ChatThread from "@/components/ChatThread";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export default async function StayMessageThreadPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/messages");

  const { id } = await params;
  const conversation = await prisma.stayConversation.findUnique({
    where: { id },
    include: { stay: { select: { title: true } } },
  });

  if (!conversation || conversation.userId !== user.id) {
    notFound();
  }

  return (
    <ChatThread kind="stay" conversationId={id} otherPartyName={conversation.stay.title} backHref="/messages" />
  );
}
