import { notFound, redirect } from "next/navigation";
import MockCheckoutForm from "@/components/MockCheckoutForm";
import { getServerDictionary } from "@/i18n/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export default async function GuideCheckoutPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { id } = await params;
  const { dict: t } = await getServerDictionary();

  const booking = await prisma.guideBooking.findUnique({
    where: { id },
    include: { guide: { select: { displayName: true } } },
  });

  if (!booking || booking.userId !== user.id) {
    notFound();
  }

  if (booking.status === "PAID") {
    redirect("/profile");
  }

  return (
    <main className="relative flex-1 py-10 lg:py-16"><div className="grid-fade absolute inset-0"/><div className="app-container relative"><header className="mb-9 text-center"><p className="eyebrow text-sm text-cobalt">Checkout</p><h1 className="mt-2 font-display text-4xl lg:text-5xl">{t.checkout.heading}</h1></header>
      <MockCheckoutForm
        kind="guide"
        bookingId={booking.id}
        summaryLabel={`${booking.guide.displayName} · ${booking.days} ${t.booking.daysLabel.toLowerCase()}`}
        totalPrice={booking.totalPrice}
        originalPrice={booking.originalPrice}
        discountPercent={booking.discountPercent}
        currency={booking.currency}
      /></div></main>
  );
}
