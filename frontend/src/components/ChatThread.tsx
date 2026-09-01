"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Languages, Phone, PhoneIncoming, PhoneOff, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { fetchMessages, sendMessage } from "@/lib/guideApi";
import { fetchServiceMessages, sendServiceMessage } from "@/lib/providerApi";
import { fetchStayMessages, sendStayMessage } from "@/lib/stayApi";
import CallPanel from "./CallPanel";
import { useLocale } from "./LocaleProvider";
import type { Locale } from "@/i18n/config";
import type { LanguageCode } from "@/lib/types";

const POLL_INTERVAL_MS = 3000;
const CALL_STATUS_POLL_MS = 1500;
const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

const LOCALE_TO_LANGUAGE: Record<Locale, LanguageCode> = {
  en: "en",
  fr: "fr",
  es: "es",
  de: "de",
  it: "it",
  zh: "zh",
  ar: "msa",
  ary: "darija",
};

interface ThreadMessage {
  id: string;
  senderType: string;
  body: string;
  createdAt?: string;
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
  const { dict: t, locale } = useLocale();
  const searchParams = useSearchParams();
  const [messages, setMessages] = useState<ThreadMessage[] | null>(null);
  const [viewerType, setViewerType] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [otherPartyOnline, setOtherPartyOnline] = useState(false);
  const [callOpen, setCallOpen] = useState(false);
  const [incomingCall, setIncomingCall] = useState(false);
  const [declined, setDeclined] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const ringToneRef = useRef<{ ctx: AudioContext; interval: ReturnType<typeof setInterval> } | null>(null);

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
          setOtherPartyOnline(data.otherPartyOnline);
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

  useEffect(() => {
    if (kind !== "guide") return;
    let cancelled = false;

    async function pollCallStatus() {
      try {
        const res = await fetch(`${API_BASE}/api/call/${conversationId}/status`);
        const data = await res.json();
        const ringing = !callOpen && !declined && data.participants === 1;
        if (!cancelled) setIncomingCall(ringing);
      } catch {
        // ignore transient failures
      }
    }

    pollCallStatus();
    const interval = setInterval(pollCallStatus, CALL_STATUS_POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [kind, conversationId, callOpen, declined]);

  useEffect(() => {
    if (!incomingCall) {
      setDeclined(false);
    }
  }, [incomingCall]);

  // Arriving here from the global incoming-call overlay ("?call=1") means the call
  // was already accepted — open the call panel straight away.
  useEffect(() => {
    if (searchParams.get("call")) {
      setCallOpen(true);
      setIncomingCall(false);
    }
  }, [searchParams]);

  // A short two-tone ringtone, synthesized on the fly — no audio asset needed.
  useEffect(() => {
    if (!incomingCall) {
      if (ringToneRef.current) {
        clearInterval(ringToneRef.current.interval);
        ringToneRef.current.ctx.close().catch(() => {});
        ringToneRef.current = null;
      }
      return;
    }

    const ctx = new AudioContext();
    function ring() {
      const now = ctx.currentTime;
      [0, 0.28].forEach((offset) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.value = 880;
        osc.type = "sine";
        gain.gain.setValueAtTime(0, now + offset);
        gain.gain.linearRampToValueAtTime(0.15, now + offset + 0.02);
        gain.gain.linearRampToValueAtTime(0, now + offset + 0.22);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.25);
      });
    }
    ring();
    const interval = setInterval(ring, 1800);
    ringToneRef.current = { ctx, interval };

    return () => {
      clearInterval(interval);
      ctx.close().catch(() => {});
      ringToneRef.current = null;
    };
  }, [incomingCall]);

  async function declineCall() {
    setDeclined(true);
    try {
      const ws = new WebSocket(`${API_BASE.replace(/^http/, "ws")}/api/call/ws/${conversationId}`);
      ws.onopen = () => {
        ws.send(JSON.stringify({ type: "hangup" }));
        setTimeout(() => ws.close(), 200);
      };
    } catch {
      // best-effort — the caller will simply time out waiting
    }
  }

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
    <main className="flex-1 bg-background px-4 py-6 lg:py-10">
      <div className="mx-auto flex w-full max-w-4xl flex-col overflow-hidden border border-border bg-surface shadow-[0_18px_55px_rgba(20,30,26,.09)]">
      <header className="flex items-center gap-4 border-b border-border px-4 py-4 md:px-6">
        <Link href={backHref} className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-muted hover:border-cobalt hover:text-cobalt" aria-label={t.messaging.backToInbox}><ArrowLeft size={18}/></Link>
        <span className="relative flex h-11 w-11 items-center justify-center rounded-full bg-[#eee7d9] font-display text-lg text-cobalt">{otherPartyName.slice(0,1).toUpperCase()}<span className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-surface ${otherPartyOnline?"bg-emerald-500":"bg-slate-400"}`}/></span>
        <div className="flex-1"><h1 className="font-display text-lg leading-tight">{otherPartyName}</h1><p className={`text-xs ${otherPartyOnline?"text-emerald-600":"text-muted"}`}>{otherPartyOnline?t.messaging.activeNow:t.messaging.offline}</p></div>
        {kind === "guide" && (
          <button
            onClick={() => setCallOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-cobalt text-white hover:bg-cobalt/90 transition-colors"
            aria-label="Start live translation"
            title="Live translation"
          >
            <Languages size={17} />
          </button>
        )}
      </header>

      <div className="flex min-h-[55vh] max-h-[65vh] flex-1 flex-col gap-3 overflow-y-auto bg-[linear-gradient(rgba(250,247,240,.92),rgba(250,247,240,.92)),url('/texture-paper.jpg')] p-4 md:p-7">
        {messages === null ? (
          <div className="h-8 w-8 mx-auto my-auto rounded-full border-2 border-cobalt border-t-transparent animate-spin" />
        ) : (
          messages.map((m) => {
            const isMine = m.senderType === viewerType;
            return (
              <div key={m.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm leading-6 shadow-sm ${
                    isMine ? "rounded-br-sm bg-cobalt text-white" : "rounded-bl-sm border border-border bg-white"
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

      <form onSubmit={handleSend} className="flex gap-3 border-t border-border bg-surface p-4 md:p-5">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={t.messaging.typePlaceholder}
          className="flex-1 rounded-full border border-border bg-background px-5 py-3 text-sm outline-none focus:border-cobalt"
        />
        <button
          type="submit"
          disabled={sending || !draft.trim()}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-cobalt text-white hover:bg-cobalt/90 disabled:opacity-50 transition-colors"
          aria-label={t.messaging.send}
        >
          <Send size={17}/>
        </button>
      </form>
      </div>

      <AnimatePresence>
        {incomingCall && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[260] flex flex-col items-center justify-center gap-8 bg-black/85 text-white"
          >
            <motion.span
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
              className="flex h-24 w-24 items-center justify-center rounded-full bg-saffron/20 text-saffron"
            >
              <PhoneIncoming size={36} />
            </motion.span>
            <div className="text-center">
              <p className="text-sm text-white/60">Wants to talk with live translation</p>
              <p className="mt-1 font-display text-3xl">{otherPartyName}</p>
            </div>
            <div className="flex items-center gap-6">
              <button
                onClick={declineCall}
                aria-label="Decline call"
                className="flex h-16 w-16 items-center justify-center rounded-full bg-brick text-white hover:bg-brick/90"
              >
                <PhoneOff size={24} />
              </button>
              <button
                onClick={() => {
                  setIncomingCall(false);
                  setCallOpen(true);
                }}
                aria-label="Accept call"
                className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500 text-white hover:bg-emerald-600"
              >
                <Phone size={24} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {callOpen && (
        <CallPanel
          roomId={conversationId}
          otherPartyName={otherPartyName}
          defaultMyLanguage={LOCALE_TO_LANGUAGE[locale]}
          defaultTheirLanguage={viewerType === "user" ? "darija" : "en"}
          onClose={() => setCallOpen(false)}
        />
      )}
    </main>
  );
}
