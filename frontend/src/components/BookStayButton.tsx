"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createStayBooking } from "@/lib/stayApi";
import { discountPercentForLevel, levelForXp } from "@/lib/xp";
import { useAuth } from "./AuthProvider";
import { useLocale } from "./LocaleProvider";

export default function BookStayButton({
  stayId,
  pricePerNight,
  currency,
  capacity,
}: {
  stayId: string;
  pricePerNight: number;
  currency: string;
  capacity: number;
}) {
  const { user, loading } = useAuth();
  const { dict: t } = useLocale();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (loading) return null;

  if (!user) {
    return (
      <Link
        href={`/login?next=/stays/${stayId}`}
        className="border border-cobalt text-cobalt px-5 py-2.5 text-sm font-medium hover:bg-cobalt hover:text-surface transition-colors"
      >
        {t.booking.signInToBook}
      </Link>
    );
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="border border-cobalt text-cobalt px-5 py-2.5 text-sm font-medium hover:bg-cobalt hover:text-surface transition-colors"
      >
        {t.booking.bookThisStay}
      </button>
    );
  }

  const nights =
    checkIn && checkOut
      ? Math.max(0, Math.round((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000))
      : 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const booking = await createStayBooking(stayId, checkIn, checkOut, guests);
      router.push(`/checkout/stay/${booking.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full flex flex-col gap-3 border border-cobalt px-5 py-4">
      <p className="text-sm font-medium">{t.booking.bookThisStay}</p>

      <div className="flex flex-wrap gap-3">
        <label className="flex flex-col gap-1 text-sm">
          {t.booking.checkInLabel}
          <input
            type="date"
            required
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
            className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          {t.booking.checkOutLabel}
          <input
            type="date"
            required
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          {t.booking.guestsLabel}
          <input
            type="number"
            min={1}
            max={capacity}
            required
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            className="w-20 border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
          />
        </label>
      </div>

      {nights > 0 && (() => {
        const original = pricePerNight * nights;
        const discount = discountPercentForLevel(levelForXp(user.xp).level);
        const total = Math.round(original * (1 - discount / 100));
        return discount > 0 ? (
          <div className="text-sm">
            <p className="text-muted line-through">{original} {currency}</p>
            <p className="text-saffron">
              {t.booking.totalLabel}: {total} {currency} <span className="text-xs">(Level {levelForXp(user.xp).level} discount: -{discount}%)</span>
            </p>
          </div>
        ) : (
          <p className="text-sm text-saffron">
            {t.booking.totalLabel}: {original} {currency}
          </p>
        );
      })()}

      {error && <p className="text-sm text-brick">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="bg-foreground text-surface py-2.5 text-sm font-medium hover:bg-cobalt disabled:opacity-50 transition-colors"
      >
        {submitting ? t.booking.submitting : t.booking.submit}
      </button>
    </form>
  );
}
