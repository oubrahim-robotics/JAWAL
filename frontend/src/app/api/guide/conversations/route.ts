import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentGuideId } from "@/lib/guideSession";

export async function GET() {
  const guideId = await getCurrentGuideId();
  if (!guideId) {
    return NextResponse.json({ error: "You must be signed in." }, { status: 401 });
  }

  const conversations = await prisma.conversation.findMany({
    where: { guideId },
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { id: true, displayName: true } },
      messages: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });

  return NextResponse.json({
    conversations: conversations.map((c) => ({
      id: c.id,
      user: c.user,
      lastMessage: c.messages[0] ?? null,
    })),
  });
}
