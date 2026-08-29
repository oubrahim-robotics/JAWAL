"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { fetchMessages, sendMessage } from "@/lib/guideApi";
import { fetchServiceMessages, sendServiceMessage } from "@/lib/providerApi";
import { fetchStayMessages, sendStayMessage } from "@/lib/stayApi";
import { useLocale } from "./LocaleProvider";

const POLL_INTERVAL_MS = 3000;

interface ThreadMessage {
  id: string;
  senderType: string;
  body: string;
}

export default function ChatThread({
  kind,
  conversationId,
  otherPartyName,
  backHref,
}: {
  kind: "guide" | "stay" | "service";
  conversationId: string;
  otherPartyName: string;
  backHref: string;
}) {
  const { dict: t } = useLocale();
  const [messages, setMessages] = useState<ThreadMessage[] | null>(null);
  const [viewerType, setViewerType] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const fetchThread = kind === "guide" ? fetchMessages : kind === "stay" ? fetchStayMessages : fetchServiceMessages;
  const sendThreadMessage = kind === "guide" ? sendMessage : kind === "stay" ? sendStayMessage : sendServiceMessage;

  useEffect(() => {
    let cancelled = false;

    async function poll() {
      try {
        const data = await fetchThread(conversationId);
        if (!cancelled) {
          setMessages(data.messages);
          setViewerType(data.viewerType);
        }
      } catch {
        // keep last known state on a transient failure
      }
    }

    poll();
    const interval = setInterval(poll, POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [conversationId, fetchThread]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setSending(true);
    try {
      const message = await sendThreadMessage(conversationId, text);
      setMessages((prev) => (prev ? [...prev, message] : [message]));
      setDraft("");
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="flex-1 flex flex-col items-center px-5 py-8 gap-4 zellige-pattern">
      <div className="w-full max-w-xl flex items-center gap-3">
        <Link href={backHref} className="text-sm text-muted hover:text-foreground transition-colors">
          ← {t.messaging.backToInbox}
        </Link>
        <span className="font-display text-lg">{otherPartyName}</span>
      </div>

      <div className="w-full max-w-xl flex-1 flex flex-col gap-2 border border-border-strong bg-surface p-4 min-h-[50vh] max-h-[60vh] overflow-y-auto">
        {messages === null ? (
          <div className="h-8 w-8 mx-auto my-auto rounded-full border-2 border-cobalt border-t-transparent animate-spin" />
        ) : (
          messages.map((m) => {
            const isMine = m.senderType === viewerType;
            return (
              <div key={m.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[75%] px-3.5 py-2 text-sm ${
                    isMine ? "bg-foreground text-surface" : "border border-border bg-surface-raised"
                  }`}
                >
                  {m.body}
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSend} className="w-full max-w-xl flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={t.messaging.typePlaceholder}
          className="flex-1 border border-border bg-surface-raised px-3 py-2.5 text-sm outline-none focus:border-cobalt"
        />
        <button
          type="submit"
          disabled={sending || !draft.trim()}
          className="bg-foreground text-surface px-5 py-2.5 text-sm font-medium hover:bg-cobalt disabled:opacity-50 transition-colors"
        >
          {t.messaging.send}
        </button>
      </form>
    </main>
  );
}
