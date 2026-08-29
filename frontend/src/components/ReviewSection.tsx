"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { fetchGuideReviews, submitGuideReview } from "@/lib/guideApi";
import { fetchServiceReviews, submitServiceReview } from "@/lib/providerApi";
import { fetchStayReviews, submitStayReview } from "@/lib/stayApi";
import { ReviewsResponse } from "@/lib/types";
import { useAuth } from "./AuthProvider";
import { useLocale } from "./LocaleProvider";
import StarRating from "./StarRating";

export default function ReviewSection({ kind, targetId }: { kind: "guide" | "stay" | "service"; targetId: string }) {
  const { dict: t } = useLocale();
  const { user, loading: authLoading } = useAuth();
  const [data, setData] = useState<ReviewsResponse | null>(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const fetchReviews = kind === "guide" ? fetchGuideReviews : kind === "stay" ? fetchStayReviews : fetchServiceReviews;
  const submitReview = kind === "guide" ? submitGuideReview : kind === "stay" ? submitStayReview : submitServiceReview;

  useEffect(() => {
    fetchReviews(targetId).then(setData);
  }, [targetId, fetchReviews]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!rating) return;
    setSubmitting(true);
    setError(null);
    setSaved(false);
    try {
      await submitReview(targetId, rating, comment);
      setSaved(true);
      const refreshed = await fetchReviews(targetId);
      setData(refreshed);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full flex flex-col gap-5">
      <div className="flex items-center gap-2">
        <p className="eyebrow text-cobalt text-sm">{t.reviews.heading}</p>
        {data && data.count > 0 && (
          <span className="flex items-center gap-1.5 text-sm text-muted">
            <StarRating value={data.average ?? 0} />
            {data.average?.toFixed(1)} ({data.count})
          </span>
        )}
      </div>

      {data && data.reviews.length > 0 && (
        <div className="flex flex-col gap-3">
          {data.reviews.map((r) => (
            <div key={r.id} className="border border-border px-4 py-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{r.reviewerName}</span>
                <StarRating value={r.rating} />
              </div>
              {r.comment && <p className="text-sm text-muted mt-1">{r.comment}</p>}
            </div>
          ))}
        </div>
      )}

      {data && data.reviews.length === 0 && <p className="text-sm text-muted">{t.reviews.noReviews}</p>}

      {!authLoading && !user && (
        <Link href="/login" className="text-sm text-cobalt underline underline-offset-4">
          {t.reviews.signInToReview}
        </Link>
      )}

      {!authLoading && user && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 border border-border-strong bg-surface p-5">
          <p className="text-sm font-medium">{t.reviews.leaveReview}</p>

          <div className="flex flex-col gap-1 text-sm">
            {t.reviews.ratingLabel}
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  className={`text-2xl leading-none ${n <= rating ? "text-saffron" : "text-border-strong"}`}
                  aria-label={`${n} stars`}
                >
                  <Star size={22} fill="currentColor" />
                </button>
              ))}
            </div>
          </div>

          <label className="flex flex-col gap-1 text-sm">
            {t.reviews.commentLabel}
            <textarea
              rows={2}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt resize-none"
            />
          </label>

          {error && <p className="text-sm text-brick">{error}</p>}
          {saved && <p className="text-sm text-saffron">{t.reviews.updated}</p>}

          <button
            type="submit"
            disabled={submitting || !rating}
            className="bg-foreground text-surface py-2 text-sm font-medium hover:bg-cobalt disabled:opacity-50 transition-colors"
          >
            {submitting ? t.reviews.submitting : t.reviews.submit}
          </button>
        </form>
      )}
    </div>
  );
}
