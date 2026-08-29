import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/session";

export async function POST(request: Request) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: "You must be signed in to message a provider." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const serviceId = typeof body?.serviceId === "string" ? body.serviceId : "";
  if (!serviceId) {
    return NextResponse.json({ error: "serviceId is required." }, { status: 400 });
  }

  const service = await prisma.service.findUnique({ where: { id: serviceId } });
  if (!service || service.status !== "APPROVED") {
    return NextResponse.json({ error: "Service not found." }, { status: 404 });
  }

  const conversation = await prisma.serviceConversation.upsert({
    where: { userId_serviceId: { userId, serviceId } },
    update: {},
    create: { userId, serviceId, providerId: service.providerId },
  });

  return NextResponse.json({ id: conversation.id });
}

export async function GET() {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: "You must be signed in." }, { status: 401 });
  }

  const conversations = await prisma.serviceConversation.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      service: { select: { id: true, title: true } },
      messages: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });

  return NextResponse.json({
    conversations: conversations.map((c) => ({
      id: c.id,
      service: c.service,
      lastMessage: c.messages[0] ?? null,
    })),
  });
}
