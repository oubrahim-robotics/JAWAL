import { notFound, redirect } from "next/navigation";
import ChatThread from "@/components/ChatThread";
import { prisma } from "@/lib/prisma";
import { getCurrentGuideId } from "@/lib/guideSession";

export default async function GuideMessageThreadPage({ params }: { params: Promise<{ id: string }> }) {
  const guideId = await getCurrentGuideId();
  if (!guideId) redirect("/guide/login");

  const { id } = await params;
  const conversation = await prisma.conversation.findUnique({
    where: { id },
    include: { user: { select: { displayName: true } } },
  });

  if (!conversation || conversation.guideId !== guideId) {
    notFound();
  }

  return (
    <ChatThread kind="guide" conversationId={id} otherPartyName={conversation.user.displayName} backHref="/guide/dashboard" />
  );
}
