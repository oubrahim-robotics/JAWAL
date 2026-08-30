import { notFound, redirect } from "next/navigation";
import MockCheckoutForm from "@/components/MockCheckoutForm";
import { getServerDictionary } from "@/i18n/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export default async function ServiceCheckoutPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { id } = await params;
  const { dict: t } = await getServerDictionary();

  const booking = await prisma.serviceBooking.findUnique({
    where: { id },
    include: { service: { select: { title: true, priceUnit: true } } },
  });

  if (!booking || booking.userId !== user.id) {
    notFound();
  }

  if (booking.status === "PAID") {
    redirect("/profile");
  }

  const unitLabel = t.servicesPage.unit[booking.service.priceUnit as "hour" | "day" | "job"];
  const scheduledLabel = booking.scheduledFor ? ` · ${booking.scheduledFor.toLocaleDateString()}` : "";

  return (
    <main className="relative flex-1 py-10 lg:py-16">
      <div className="grid-fade absolute inset-0" />
      <div className="app-container relative">
        <header className="mb-9 text-center">
          <p className="eyebrow text-sm text-cobalt">Checkout</p>
          <h1 className="mt-2 font-display text-4xl lg:text-5xl">{t.checkout.heading}</h1>
        </header>
        <MockCheckoutForm
          kind="service"
          bookingId={booking.id}
          summaryLabel={`${booking.service.title} · ${booking.quantity} ${unitLabel}${scheduledLabel}`}
          totalPrice={booking.totalPrice}
          originalPrice={booking.originalPrice}
          discountPercent={booking.discountPercent}
          currency={booking.currency}
        />
      </div>
    </main>
  );
}
