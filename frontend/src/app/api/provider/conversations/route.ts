import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentProviderId } from "@/lib/providerSession";

export async function GET() {
  const providerId = await getCurrentProviderId();
  if (!providerId) {
    return NextResponse.json({ error: "You must be signed in." }, { status: 401 });
  }

  const conversations = await prisma.serviceConversation.findMany({
    where: { providerId },
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { id: true, displayName: true } },
      service: { select: { id: true, title: true } },
      messages: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });

  return NextResponse.json({
    conversations: conversations.map((c) => ({
      id: c.id,
      user: c.user,
      service: c.service,
      lastMessage: c.messages[0] ?? null,
    })),
  });
}
