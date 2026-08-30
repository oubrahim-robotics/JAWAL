"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Mic, MicOff, Phone, PhoneOff, Send } from "lucide-react";
import { resolveAudioUrl, translateSpeech } from "@/lib/api";
import { LANGUAGES, LanguageCode } from "@/lib/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
const WS_BASE = API_BASE.replace(/^http/, "ws");
const ICE_SERVERS = [{ urls: "stun:stun.l.google.com:19302" }];

type CallState = "idle" | "connecting" | "waiting" | "connected" | "ended" | "error";

interface Caption {
  id: string;
  mine: boolean;
  originalText: string;
  translatedText: string;
  translatedLanguageLabel: string;
  audioUrl?: string;
}

function labelFor(code: LanguageCode): string {
  return LANGUAGES.find((l) => l.code === code)?.label ?? code;
}

function flagFor(code: LanguageCode): string {
  return LANGUAGES.find((l) => l.code === code)?.country ?? "un";
}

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
  const [state, setState] = useState<CallState>("connecting");
  const [muted, setMuted] = useState(false);
  const [myLanguage, setMyLanguage] = useState<LanguageCode>(defaultMyLanguage);
  const [theirLanguage, setTheirLanguage] = useState<LanguageCode>(defaultTheirLanguage);
  const [captions, setCaptions] = useState<Caption[]>([]);
  const [recording, setRecording] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const remoteAudioRef = useRef<HTMLAudioElement>(null);
  const translateAudioRef = useRef<HTMLAudioElement>(null);
  const myLanguageRef = useRef(myLanguage);
  const theirLanguageRef = useRef(theirLanguage);

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    myLanguageRef.current = myLanguage;
  }, [myLanguage]);
  useEffect(() => {
    theirLanguageRef.current = theirLanguage;
  }, [theirLanguage]);

  useEffect(() => {
    let cancelled = false;

    async function start() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        localStreamRef.current = stream;

        const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
        pcRef.current = pc;
        stream.getTracks().forEach((track) => pc.addTrack(track, stream));

        pc.ontrack = (event) => {
          if (remoteAudioRef.current) {
            remoteAudioRef.current.srcObject = event.streams[0];
            remoteAudioRef.current.play().catch(() => {});
          }
          setState("connected");
        };

        pc.onicecandidate = (event) => {
          if (event.candidate) {
            sendSignal({ type: "ice-candidate", candidate: event.candidate });
          }
        };

        pc.onconnectionstatechange = () => {
          if (pc.connectionState === "failed" || pc.connectionState === "disconnected") {
            setError("Call connection lost.");
          }
        };

        const ws = new WebSocket(`${WS_BASE}/api/call/ws/${roomId}`);
        wsRef.current = ws;

        ws.onopen = () => setState("waiting");

        ws.onmessage = async (event) => {
          const msg = JSON.parse(event.data);

          if (msg.type === "peer-joined") {
            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);
            sendSignal({ type: "offer", sdp: offer });
          } else if (msg.type === "offer") {
            await pc.setRemoteDescription(new RTCSessionDescription(msg.sdp));
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            sendSignal({ type: "answer", sdp: answer });
          } else if (msg.type === "answer") {
            await pc.setRemoteDescription(new RTCSessionDescription(msg.sdp));
          } else if (msg.type === "ice-candidate" && msg.candidate) {
            try {
              await pc.addIceCandidate(new RTCIceCandidate(msg.candidate));
            } catch {
              // ignore late/duplicate candidates
            }
          } else if (msg.type === "translation") {
            setCaptions((prev) => [
              ...prev,
              {
                id: crypto.randomUUID(),
                mine: false,
                originalText: msg.originalText,
                translatedText: msg.translatedText,
                translatedLanguageLabel: labelFor(myLanguageRef.current),
                audioUrl: msg.audioUrl,
              },
            ]);
            if (translateAudioRef.current && msg.audioUrl) {
              translateAudioRef.current.src = resolveAudioUrl(msg.audioUrl) ?? msg.audioUrl;
              translateAudioRef.current.play().catch(() => {});
            }
          } else if (msg.type === "room-full") {
            setError("This call already has two people in it.");
            setState("error");
          } else if (msg.type === "peer-left") {
            setState("ended");
          }
        };

        ws.onerror = () => setError("Couldn't reach the call server.");
      } catch {
        setError("Microphone access is required to start a call.");
        setState("error");
      }
    }

    function sendSignal(payload: unknown) {
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify(payload));
      }
    }

    start();

    return () => {
      cancelled = true;
      wsRef.current?.close();
      pcRef.current?.close();
      localStreamRef.current?.getTracks().forEach((t) => t.stop());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId]);

  function toggleMute() {
    const stream = localStreamRef.current;
    if (!stream) return;
    const nextMuted = !muted;
    stream.getAudioTracks().forEach((track) => (track.enabled = !nextMuted));
    setMuted(nextMuted);
  }

  function hangUp() {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "hangup" }));
    }
    wsRef.current?.close();
    pcRef.current?.close();
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    setState("ended");
    onClose();
  }

  async function startTranslateRecording() {
    const stream = localStreamRef.current;
    if (!stream || recording || translating) return;
    setError(null);
    try {
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => void finishTranslateRecording();
      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      setError("Couldn't start recording.");
    }
  }

  function stopTranslateRecording() {
    recorderRef.current?.stop();
    recorderRef.current = null;
  }

  async function finishTranslateRecording() {
    setRecording(false);
    const blob = new Blob(chunksRef.current, { type: "audio/webm" });
    chunksRef.current = [];
    if (blob.size < 500) return;

    setTranslating(true);
    try {
      const result = await translateSpeech(blob, theirLanguageRef.current);
      setCaptions((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          mine: true,
          originalText: result.transcript,
          translatedText: result.translated_text,
          translatedLanguageLabel: labelFor(result.to_language),
        },
      ]);
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(
          JSON.stringify({
            type: "translation",
            originalText: result.transcript,
            translatedText: result.translated_text,
            audioUrl: result.audio_url,
          })
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Translation failed.");
    } finally {
      setTranslating(false);
    }
  }

  if (!mounted) return null;

  const statusLabel =
    state === "connecting"
      ? "Connecting…"
      : state === "waiting"
        ? `Waiting for ${otherPartyName}…`
        : state === "connected"
          ? "Connected"
          : state === "ended"
            ? "Call ended"
            : "Call failed";

  return createPortal(
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[250] flex items-end justify-center bg-black/70 sm:items-center"
      >
        <audio ref={remoteAudioRef} autoPlay />
        <audio ref={translateAudioRef} />

        <motion.div
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="flex h-[92vh] w-full max-w-lg flex-col overflow-hidden bg-surface shadow-2xl sm:h-[80vh] sm:rounded-lg"
        >
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div>
              <p className="font-display text-lg">{otherPartyName}</p>
              <p className={`text-xs ${state === "connected" ? "text-emerald-600" : "text-muted"}`}>{statusLabel}</p>
            </div>
            <Phone size={18} className="text-cobalt" />
          </div>

          <div className="flex items-center gap-3 border-b border-border px-5 py-3">
            <label className="flex flex-1 items-center gap-2 text-xs">
              <span className={`fi fi-${flagFor(myLanguage)} fis !h-4 !w-4 shrink-0 !rounded-full`} />
              <select value={myLanguage} onChange={(e) => setMyLanguage(e.target.value as LanguageCode)} className="w-full bg-transparent outline-none">
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    You: {l.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-1 items-center gap-2 text-xs">
              <span className={`fi fi-${flagFor(theirLanguage)} fis !h-4 !w-4 shrink-0 !rounded-full`} />
              <select value={theirLanguage} onChange={(e) => setTheirLanguage(e.target.value as LanguageCode)} className="w-full bg-transparent outline-none">
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {otherPartyName}: {l.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
            {captions.length === 0 && (
              <p className="mt-8 text-center text-sm text-muted">
                Hold the translate button below when you say something the other person won&apos;t understand.
              </p>
            )}
            {captions.map((c) => (
              <div key={c.id} className={`flex flex-col gap-1 ${c.mine ? "items-end text-right" : "items-start text-left"}`}>
                <p className="text-[10px] uppercase tracking-wide text-muted">{c.originalText}</p>
                <div className={`max-w-[85%] border px-3.5 py-2 text-sm ${c.mine ? "border-cobalt bg-cobalt/5" : "border-saffron bg-saffron/5"}`}>
                  <span className="mr-1 text-[10px] uppercase tracking-wide text-muted">→ {c.translatedLanguageLabel}</span>
                  {c.translatedText}
                </div>
              </div>
            ))}
          </div>

          {error && <p className="px-5 pb-2 text-center text-xs text-brick">{error}</p>}

          <div className="flex items-center justify-center gap-4 border-t border-border p-5">
            <button
              onClick={toggleMute}
              aria-label={muted ? "Unmute" : "Mute"}
              className={`flex h-12 w-12 items-center justify-center rounded-full border transition-colors ${muted ? "border-brick text-brick" : "border-border-strong text-muted hover:border-cobalt hover:text-cobalt"}`}
            >
              {muted ? <MicOff size={18} /> : <Mic size={18} />}
            </button>

            <button
              onPointerDown={startTranslateRecording}
              onPointerUp={stopTranslateRecording}
              onPointerLeave={() => recording && stopTranslateRecording()}
              disabled={translating || state !== "connected"}
              className={`flex h-16 flex-1 max-w-[200px] items-center justify-center gap-2 text-sm font-medium transition-colors disabled:opacity-40 ${
                recording ? "bg-brick text-white" : "bg-saffron text-white hover:bg-saffron-light"
              }`}
            >
              <Send size={16} />
              {recording ? "Listening…" : translating ? "Translating…" : "Hold to translate"}
            </button>

            <button
              onClick={hangUp}
              aria-label="Hang up"
              className="flex h-12 w-12 items-center justify-center rounded-full bg-brick text-white hover:bg-brick/90"
            >
              <PhoneOff size={18} />
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body
  );
}
