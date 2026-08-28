import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/session";

export async function POST(request: Request) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: "You must be signed in to message a guide." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const guideId = typeof body?.guideId === "string" ? body.guideId : "";
  if (!guideId) {
    return NextResponse.json({ error: "guideId is required." }, { status: 400 });
  }

  const guide = await prisma.guide.findUnique({ where: { id: guideId } });
  if (!guide || guide.status !== "APPROVED") {
    return NextResponse.json({ error: "Guide not found." }, { status: 404 });
  }

  const conversation = await prisma.conversation.upsert({
    where: { userId_guideId: { userId, guideId } },
    update: {},
    create: { userId, guideId },
  });

  return NextResponse.json({ id: conversation.id });
}

export async function GET() {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: "You must be signed in." }, { status: 401 });
  }

  const conversations = await prisma.conversation.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      guide: { select: { id: true, displayName: true, photoUrl: true } },
      messages: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });

  return NextResponse.json({
    conversations: conversations.map((c) => ({
      id: c.id,
      guide: c.guide,
      lastMessage: c.messages[0] ?? null,
    })),
  });
}
