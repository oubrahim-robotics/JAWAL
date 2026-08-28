import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/session";

export async function POST(request: Request) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: "You must be signed in to message a host." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const stayId = typeof body?.stayId === "string" ? body.stayId : "";
  if (!stayId) {
    return NextResponse.json({ error: "stayId is required." }, { status: 400 });
  }

  const stay = await prisma.stay.findUnique({ where: { id: stayId } });
  if (!stay || stay.status !== "APPROVED") {
    return NextResponse.json({ error: "Stay not found." }, { status: 404 });
  }

  const conversation = await prisma.stayConversation.upsert({
    where: { userId_stayId: { userId, stayId } },
    update: {},
    create: { userId, stayId, hostId: stay.hostId },
  });

  return NextResponse.json({ id: conversation.id });
}

export async function GET() {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: "You must be signed in." }, { status: 401 });
  }

  const conversations = await prisma.stayConversation.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      stay: { select: { id: true, title: true, photoUrl: true } },
      messages: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });

  return NextResponse.json({
    conversations: conversations.map((c) => ({
      id: c.id,
      stay: c.stay,
      lastMessage: c.messages[0] ?? null,
    })),
  });
}
