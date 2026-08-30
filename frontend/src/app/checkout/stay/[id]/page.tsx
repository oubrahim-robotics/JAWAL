import { notFound, redirect } from "next/navigation";
import MockCheckoutForm from "@/components/MockCheckoutForm";
import { getServerDictionary } from "@/i18n/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export default async function StayCheckoutPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { id } = await params;
  const { dict: t } = await getServerDictionary();

  const booking = await prisma.stayBooking.findUnique({
    where: { id },
    include: { stay: { select: { title: true } } },
  });

  if (!booking || booking.userId !== user.id) {
    notFound();
  }

  if (booking.status === "PAID") {
    redirect("/profile");
  }

  const checkInLabel = booking.checkIn.toLocaleDateString();
  const checkOutLabel = booking.checkOut.toLocaleDateString();

  return (
    <main className="relative flex-1 py-10 lg:py-16"><div className="grid-fade absolute inset-0"/><div className="app-container relative"><header className="mb-9 text-center"><p className="eyebrow text-sm text-cobalt">Checkout</p><h1 className="mt-2 font-display text-4xl lg:text-5xl">{t.checkout.heading}</h1></header>
      <MockCheckoutForm
        kind="stay"
        bookingId={booking.id}
        summaryLabel={`${booking.stay.title} · ${checkInLabel} → ${checkOutLabel} · ${booking.guests} ${t.staysPage.capacityLabel.toLowerCase()}`}
        totalPrice={booking.totalPrice}
        originalPrice={booking.originalPrice}
        discountPercent={booking.discountPercent}
        currency={booking.currency}
      /></div></main>
  );
}
