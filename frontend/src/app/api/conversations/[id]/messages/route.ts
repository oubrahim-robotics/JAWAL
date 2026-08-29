import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentGuideId } from "@/lib/guideSession";
import { getCurrentUserId } from "@/lib/session";

async function resolveViewer(conversationId: string) {
  const conversation = await prisma.conversation.findUnique({ where: { id: conversationId } });
  if (!conversation) return null;

  const userId = await getCurrentUserId();
  if (userId && userId === conversation.userId) {
    return { conversation, senderType: "user" as const };
  }

  const guideId = await getCurrentGuideId();
  if (guideId && guideId === conversation.guideId) {
    return { conversation, senderType: "guide" as const };
  }

  return null;
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await resolveViewer(id);
  if (!viewer) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const messages = await prisma.message.findMany({
    where: { conversationId: id },
    orderBy: { createdAt: "asc" },
  });

  const otherType = viewer.senderType === "user" ? "guide" : "user";
  const last = messages.at(-1);
  const otherPartyOnline = !!last && last.senderType === otherType && Date.now() - last.createdAt.getTime() < 5 * 60 * 1000;
  return NextResponse.json({ messages, viewerType: viewer.senderType, otherPartyOnline });
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await resolveViewer(id);
  if (!viewer) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const text = typeof body?.body === "string" ? body.body.trim() : "";
  if (!text) {
    return NextResponse.json({ error: "Message body is required." }, { status: 400 });
  }

  const message = await prisma.message.create({
    data: { conversationId: id, senderType: viewer.senderType, body: text },
  });

  return NextResponse.json({ message });
}
