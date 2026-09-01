"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Languages, Mic, MicOff, PhoneOff, Subtitles } from "lucide-react";
import { translateText } from "@/lib/api";
import { LANGUAGES, LanguageCode } from "@/lib/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
const WS_BASE = API_BASE.replace(/^http/, "ws");

const SPEECH_LOCALE: Record<LanguageCode, string> = {
  darija: "ar-MA",
  msa: "ar-SA",
  en: "en-US",
  fr: "fr-FR",
  es: "es-ES",
  de: "de-DE",
  it: "it-IT",
  zh: "zh-CN",
};

type SessionState = "connecting" | "waiting" | "live" | "ended" | "error";

interface Caption {
  id: string;
  mine: boolean;
  original: string;
  translated: string;
}

function flagFor(code: LanguageCode): string {
  return LANGUAGES.find((l) => l.code === code)?.country ?? "un";
}

/**
 * Live translated conversation over the signaling WebSocket.
 *
 * This deliberately carries no WebRTC audio. Peer-to-peer media needs a publicly
 * reachable TURN relay to survive real-world NATs, which this deployment does not
 * have (the host sits behind a tunnel with no public IP), so calls negotiated fine
 * but carried zero audio. Text-only needs nothing but the WebSocket, which already
 * works everywhere the app does.
 */
export default function CallPanel({
  roomId,
  otherPartyName,
  defaultMyLanguage,
  defaultTheirLanguage,
  onClose,
}: {
  roomId: string;
  otherPartyName: string;
  defaultMyLanguage: LanguageCode;
  defaultTheirLanguage: LanguageCode;
  onClose: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  const [state, setState] = useState<SessionState>("connecting");
  const [listening, setListening] = useState(true);
  const [myLanguage, setMyLanguage] = useState<LanguageCode>(defaultMyLanguage);
  const [theirLanguage, setTheirLanguage] = useState<LanguageCode>(defaultTheirLanguage);
  const [captions, setCaptions] = useState<Caption[]>([]);
  const [captionsSupported, setCaptionsSupported] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const activeRef = useRef(true);
  const listeningRef = useRef(true);
  const myLanguageRef = useRef(myLanguage);
  const theirLanguageRef = useRef(theirLanguage);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    myLanguageRef.current = myLanguage;
  }, [myLanguage]);
  useEffect(() => {
    theirLanguageRef.current = theirLanguage;
  }, [theirLanguage]);
  useEffect(() => {
    listeningRef.current = listening;
  }, [listening]);
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [captions]);

  function sendSignal(payload: unknown) {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(payload));
    }
  }

  useEffect(() => {
    activeRef.current = true;
    // Scoped to this socket: React StrictMode mounts effects twice in dev, and the
    // teardown close() fires onerror on the discarded socket. Without this guard the
    // dead socket paints a scary "couldn't reach the server" over a healthy session.
    let disposed = false;
    const ws = new WebSocket(`${WS_BASE}/api/call/ws/${roomId}`);
    wsRef.current = ws;

    ws.onopen = () => {
      if (disposed) return;
      setState((s) => (s === "connecting" ? "waiting" : s));
    };

    ws.onmessage = (event) => {
      if (disposed) return;
      const msg = JSON.parse(event.data);
      if (msg.type === "peer-joined" || msg.type === "hello") {
        setState("live");
        // Let the peer that just arrived know someone is already here.
        if (msg.type === "peer-joined") sendSignal({ type: "hello" });
      } else if (msg.type === "caption") {
        setCaptions((prev) => [
          ...prev.slice(-49),
          { id: crypto.randomUUID(), mine: false, original: msg.original, translated: msg.translated },
        ]);
      } else if (msg.type === "room-full") {
        setError("This conversation already has two people in it.");
        setState("error");
      } else if (msg.type === "peer-left") {
        setState("ended");
      }
    };

    ws.onerror = () => {
      if (disposed) return;
      setError("Couldn't reach the translation server.");
      setState("error");
    };

    return () => {
      disposed = true;
      activeRef.current = false;
      recognitionRef.current?.stop();
      ws.close();
    };
  }, [roomId]);

  // Continuously transcribe my own speech, translate each finished sentence, and
  // push it to the other side as a subtitle.
  useEffect(() => {
    if (state !== "live") return;

    const SpeechRecognitionCtor: { new (): SpeechRecognition } | undefined =
      window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!SpeechRecognitionCtor) {
      setCaptionsSupported(false);
      return;
    }

    const recognition = new SpeechRecognitionCtor();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = SPEECH_LOCALE[myLanguageRef.current];
    recognitionRef.current = recognition;

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      if (!listeningRef.current) return;
      const result = event.results[event.results.length - 1];
      const text = result[0]?.transcript?.trim();
      if (!text) return;
      void (async () => {
        setSending(true);
        try {
          const translated = await translateText(text, theirLanguageRef.current);
          setCaptions((prev) => [
            ...prev.slice(-49),
            { id: crypto.randomUUID(), mine: true, original: text, translated },
          ]);
          sendSignal({ type: "caption", original: text, translated });
        } catch {
          // a dropped line isn't worth interrupting the conversation over
        } finally {
          setSending(false);
        }
      })();
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setCaptionsSupported(false);
        setError("Microphone access is required for live translation.");
      }
    };

    recognition.onend = () => {
      if (activeRef.current) {
        try {
          recognition.start();
        } catch {
          // already running
        }
      }
    };

    try {
      recognition.start();
    } catch {
      setCaptionsSupported(false);
    }

    return () => {
      recognitionRef.current = null;
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      recognition.stop();
    };
  }, [state]);

  useEffect(() => {
    if (recognitionRef.current) recognitionRef.current.lang = SPEECH_LOCALE[myLanguage];
  }, [myLanguage]);

  function end() {
    activeRef.current = false;
    recognitionRef.current?.stop();
    sendSignal({ type: "hangup" });
    wsRef.current?.close();
    setState("ended");
    onClose();
  }

  if (!mounted) return null;

  const statusLabel =
    state === "connecting"
      ? "Connecting…"
      : state === "waiting"
        ? `Waiting for ${otherPartyName} to join…`
        : state === "live"
          ? listening
            ? "Live — speak normally"
            : "Paused"
          : state === "ended"
            ? "Session ended"
            : "Couldn't connect";

  return createPortal(
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[250] flex items-end justify-center bg-black/70 sm:items-center"
      >
        <motion.div
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="flex h-[100svh] w-full max-w-lg flex-col overflow-hidden bg-surface pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)] shadow-2xl sm:h-[80svh] sm:rounded-lg sm:pb-0 sm:pt-0"
        >
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div>
              <p className="font-display text-lg">{otherPartyName}</p>
              <p className={`text-xs ${state === "live" ? "text-emerald-600" : "text-muted"}`}>{statusLabel}</p>
            </div>
            <Languages size={18} className="text-cobalt" />
          </div>

          <div className="flex items-center gap-2 border-b border-border px-4 py-3 sm:gap-3 sm:px-5">
            <label className="flex min-w-0 flex-1 items-center gap-1.5 text-xs">
              <span className={`fi fi-${flagFor(myLanguage)} fis !h-4 !w-4 shrink-0 !rounded-full`} />
              <select
                value={myLanguage}
                onChange={(e) => setMyLanguage(e.target.value as LanguageCode)}
                className="w-full min-w-0 truncate bg-transparent outline-none"
                aria-label="Your language"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    You: {l.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex min-w-0 flex-1 items-center gap-1.5 text-xs">
              <span className={`fi fi-${flagFor(theirLanguage)} fis !h-4 !w-4 shrink-0 !rounded-full`} />
              <select
                value={theirLanguage}
                onChange={(e) => setTheirLanguage(e.target.value as LanguageCode)}
                className="w-full min-w-0 truncate bg-transparent outline-none"
                aria-label={`${otherPartyName}'s language`}
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    Them: {l.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex flex-1 flex-col gap-3 overflow-y-auto bg-[#141210] p-5">
            {!captionsSupported && (
              <p className="text-center text-xs text-white/50">
                Live translation needs Chrome or Edge on this device.
              </p>
            )}

            {captions.length === 0 && captionsSupported && (
              <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center text-sm text-white/40">
                <Subtitles size={22} className="text-white/25" />
                <p>Speak in {LANGUAGES.find((l) => l.code === myLanguage)?.label}.</p>
                <p className="text-xs">
                  {otherPartyName} sees it instantly in {LANGUAGES.find((l) => l.code === theirLanguage)?.label} — and
                  their replies appear here in yours.
                </p>
              </div>
            )}

            {captions.map((c) => (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex flex-col gap-0.5 ${c.mine ? "items-end text-right" : "items-start text-left"}`}
              >
                <p className="text-[10px] uppercase tracking-wide text-white/30">
                  {c.mine ? "You said" : otherPartyName}
                </p>
                <p
                  className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-base leading-snug ${
                    c.mine ? "rounded-br-sm bg-cobalt text-white" : "rounded-bl-sm bg-white/10 text-white"
                  }`}
                >
                  {c.mine ? c.translated : c.translated}
                </p>
                <p className="max-w-[88%] text-[11px] text-white/35">{c.original}</p>
              </motion.div>
            ))}

            {sending && <p className="text-center text-[11px] text-white/30">translating…</p>}
            <div ref={bottomRef} />
          </div>

          {error && <p className="px-5 py-2 text-center text-xs text-brick">{error}</p>}

          <div className="flex items-center justify-center gap-6 border-t border-border p-5">
            <button
              onClick={() => setListening((v) => !v)}
              aria-label={listening ? "Pause translating" : "Resume translating"}
              className={`flex h-12 w-12 items-center justify-center rounded-full border transition-colors ${
                listening
                  ? "border-border-strong text-muted hover:border-cobalt hover:text-cobalt"
                  : "border-brick text-brick"
              }`}
            >
              {listening ? <Mic size={18} /> : <MicOff size={18} />}
            </button>

            <button
              onClick={end}
              aria-label="End session"
              className="flex h-14 w-14 items-center justify-center rounded-full bg-brick text-white hover:bg-brick/90"
            >
              <PhoneOff size={20} />
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body
  );
}
