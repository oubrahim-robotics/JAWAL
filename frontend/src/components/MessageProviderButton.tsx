"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { startServiceConversation } from "@/lib/providerApi";
import { useAuth } from "./AuthProvider";
import { useLocale } from "./LocaleProvider";

export default function MessageProviderButton({ serviceId }: { serviceId: string }) {
  const { user, loading } = useAuth();
  const { dict: t } = useLocale();
  const router = useRouter();
  const [starting, setStarting] = useState(false);

  if (loading) return null;

  if (!user) {
    return (
      <Link
        href={`/login?next=/services/${serviceId}`}
        className="border border-border-strong px-5 py-2.5 text-sm font-medium hover:bg-border-strong hover:text-surface transition-colors"
      >
        {t.serviceDetail.signInToMessage}
      </Link>
    );
  }

  async function handleClick() {
    setStarting(true);
    try {
      const { id } = await startServiceConversation(serviceId);
      router.push(`/service-messages/${id}`);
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
      {t.serviceDetail.messageCta}
    </button>
  );
}
