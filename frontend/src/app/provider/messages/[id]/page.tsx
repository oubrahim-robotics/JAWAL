import { notFound, redirect } from "next/navigation";
import ChatThread from "@/components/ChatThread";
import { prisma } from "@/lib/prisma";
import { getCurrentProviderId } from "@/lib/providerSession";

export default async function ProviderMessageThreadPage({ params }: { params: Promise<{ id: string }> }) {
  const providerId = await getCurrentProviderId();
  if (!providerId) redirect("/provider/login");

  const { id } = await params;
  const conversation = await prisma.serviceConversation.findUnique({
    where: { id },
    include: { user: { select: { displayName: true } } },
  });

  if (!conversation || conversation.providerId !== providerId) {
    notFound();
  }

  return (
    <ChatThread
      kind="service"
      conversationId={id}
      otherPartyName={conversation.user.displayName}
      backHref="/provider/dashboard"
    />
  );
}
