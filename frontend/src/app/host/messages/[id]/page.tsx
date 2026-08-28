import { notFound, redirect } from "next/navigation";
import ChatThread from "@/components/ChatThread";
import { prisma } from "@/lib/prisma";
import { getCurrentHostId } from "@/lib/hostSession";

export default async function HostMessageThreadPage({ params }: { params: Promise<{ id: string }> }) {
  const hostId = await getCurrentHostId();
  if (!hostId) redirect("/host/login");

  const { id } = await params;
  const conversation = await prisma.stayConversation.findUnique({
    where: { id },
    include: { user: { select: { displayName: true } } },
  });

  if (!conversation || conversation.hostId !== hostId) {
    notFound();
  }

  return (
    <ChatThread
      kind="stay"
      conversationId={id}
      otherPartyName={conversation.user.displayName}
      backHref="/host/dashboard"
    />
  );
}
