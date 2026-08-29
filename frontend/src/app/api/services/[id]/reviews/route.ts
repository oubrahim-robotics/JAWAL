import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/session";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const [reviews, aggregate] = await Promise.all([
    prisma.serviceReview.findMany({
      where: { serviceId: id },
      orderBy: { createdAt: "desc" },
      include: { user: { select: { displayName: true } } },
    }),
    prisma.serviceReview.aggregate({ where: { serviceId: id }, _avg: { rating: true }, _count: true }),
  ]);

  return NextResponse.json({
    reviews: reviews.map((r) => ({
      id: r.id,
      rating: r.rating,
      comment: r.comment,
      createdAt: r.createdAt,
      reviewerName: r.user.displayName,
    })),
    average: aggregate._avg.rating,
    count: aggregate._count,
  });
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: "You must be signed in to leave a review." }, { status: 401 });
  }

  const { id: serviceId } = await params;

  const conversation = await prisma.serviceConversation.findUnique({ where: { userId_serviceId: { userId, serviceId } } });
  if (!conversation) {
    return NextResponse.json({ error: "Message this provider before leaving a review." }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const rating = Number.isFinite(body?.rating) ? Math.trunc(body.rating) : 0;
  const comment = typeof body?.comment === "string" ? body.comment.trim() || null : null;

  if (rating < 1 || rating > 5) {
    return NextResponse.json({ error: "Rating must be between 1 and 5." }, { status: 400 });
  }

  const review = await prisma.serviceReview.upsert({
    where: { userId_serviceId: { userId, serviceId } },
    update: { rating, comment },
    create: { userId, serviceId, rating, comment },
  });

  return NextResponse.json({ review });
}
