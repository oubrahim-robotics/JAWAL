"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "./AuthProvider";
import { useLocale } from "./LocaleProvider";
import { startConversation } from "@/lib/guideApi";

export default function MessageGuideButton({ guideId }: { guideId: string }) {
  const { user, loading } = useAuth();
  const { dict: t } = useLocale();
  const router = useRouter();
  const [starting, setStarting] = useState(false);

  if (loading) return null;

  if (!user) {
    return (
      <Link
        href={`/login?next=/guides/${guideId}`}
        className="border border-border-strong px-5 py-2.5 text-sm font-medium hover:bg-border-strong hover:text-surface transition-colors"
      >
        {t.guideDetail.signInToMessage}
      </Link>
    );
  }

  async function handleClick() {
    setStarting(true);
    try {
      const { id } = await startConversation(guideId);
      router.push(`/messages/${id}`);
    } finally {
      setStarting(false);
    }
  }

  return (
    <button
      onClick={handleClick}
      disabled={starting}
      className="bg-foreground text-surface px-5 py-2.5 text-sm font-medium hover:bg-cobalt disabled:opacity-50 transition-colors"
    >
      {t.guideDetail.messageCta}
    </button>
  );
}
