import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentHostId } from "@/lib/hostSession";

export async function GET() {
  const hostId = await getCurrentHostId();
  if (!hostId) {
    return NextResponse.json({ error: "You must be signed in." }, { status: 401 });
  }

  const conversations = await prisma.stayConversation.findMany({
    where: { hostId },
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { id: true, displayName: true } },
      stay: { select: { id: true, title: true } },
      messages: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });

  return NextResponse.json({
    conversations: conversations.map((c) => ({
      id: c.id,
      user: c.user,
      stay: c.stay,
      lastMessage: c.messages[0] ?? null,
    })),
  });
}
