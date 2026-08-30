"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Mic, MicOff, Phone, PhoneOff, Subtitles, Volume2 } from "lucide-react";
import { translateText } from "@/lib/api";
import { LANGUAGES, LanguageCode } from "@/lib/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
const WS_BASE = API_BASE.replace(/^http/, "ws");
// STUN alone only works when both peers sit behind cooperative NATs. On symmetric
// NATs (very common on mobile carriers, hotel and conference wifi) no direct path
// exists and the call connects but carries zero media — so a TURN relay is required.
// Configure your own via env; the Open Relay project's free servers are the fallback.
const TURN_URL = process.env.NEXT_PUBLIC_TURN_URL;
const TURN_USERNAME = process.env.NEXT_PUBLIC_TURN_USERNAME;
const TURN_CREDENTIAL = process.env.NEXT_PUBLIC_TURN_CREDENTIAL;

const ICE_SERVERS: RTCIceServer[] = [
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:stun1.l.google.com:19302" },
  // No public-TURN fallback on purpose: the well-known free relays (openrelay.metered.ca)
  // no longer resolve, and a dead entry just makes ICE fail slowly with a confusing error.
  ...(TURN_URL && TURN_USERNAME && TURN_CREDENTIAL
    ? [{ urls: TURN_URL.split(",").map((u) => u.trim()), username: TURN_USERNAME, credential: TURN_CREDENTIAL }]
    : []),
];

export const HAS_TURN = Boolean(TURN_URL && TURN_USERNAME && TURN_CREDENTIAL);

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

type CallState = "idle" | "connecting" | "waiting" | "connected" | "ended" | "error";

interface Caption {
  id: string;
  mine: boolean;
  text: string;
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
  const [captionsSupported, setCaptionsSupported] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [needsAudioTap, setNeedsAudioTap] = useState(false);
  const [remoteSpeaking, setRemoteSpeaking] = useState(false);
  const [remoteLevel, setRemoteLevel] = useState(0);
  const [mediaFlowing, setMediaFlowing] = useState(false);
  const [iceState, setIceState] = useState<string>("new");
  const pendingCandidatesRef = useRef<RTCIceCandidateInit[]>([]);
  const [localCandTypes, setLocalCandTypes] = useState<Record<string, number>>({});
  const [remoteCandTypes, setRemoteCandTypes] = useState<Record<string, number>>({});
  const [candError, setCandError] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const remoteAudioRef = useRef<HTMLAudioElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const callActiveRef = useRef(true);
  const myLanguageRef = useRef(myLanguage);
  const theirLanguageRef = useRef(theirLanguage);

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    myLanguageRef.current = myLanguage;
  }, [myLanguage]);
  useEffect(() => {
    theirLanguageRef.current = theirLanguage;
  }, [theirLanguage]);

  function sendSignal(payload: unknown) {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(payload));
    }
  }

  async function flushPendingCandidates(pc: RTCPeerConnection) {
    const queued = pendingCandidatesRef.current;
    pendingCandidatesRef.current = [];
    for (const candidate of queued) {
      try {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      } catch {
        // duplicate/expired candidate — safe to skip
      }
    }
  }

  // Ringback tone while waiting for the other side to pick up — synthesized, no asset needed.
  useEffect(() => {
    if (state !== "waiting") return;
    const ctx = new AudioContext();
    function ringback() {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 425;
      osc.type = "sine";
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.08, now + 0.05);
      gain.gain.linearRampToValueAtTime(0, now + 0.9);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1);
    }
    ringback();
    const interval = setInterval(ringback, 2000);
    return () => {
      clearInterval(interval);
      ctx.close().catch(() => {});
    };
  }, [state]);

  useEffect(() => {
    let cancelled = false;
    callActiveRef.current = true;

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
        // Exposed for troubleshooting a call that connects but carries no audio:
        // `await __jowalPc.getStats()` shows whether RTP packets are actually flowing.
        (window as unknown as { __jowalPc?: RTCPeerConnection }).__jowalPc = pc;
        stream.getTracks().forEach((track) => pc.addTrack(track, stream));

        // Hand the stream to state rather than touching the <audio> element here:
        // this effect runs while the component still renders null (see `mounted`),
        // so remoteAudioRef.current can legitimately be null at this point and the
        // incoming voice would be dropped silently.
        pc.ontrack = (event) => {
          setRemoteStream(event.streams[0]);
          setState("connected");
        };

        pc.onicecandidate = (event) => {
          if (event.candidate) {
            const type = event.candidate.type ?? "unknown";
            setLocalCandTypes((prev) => ({ ...prev, [type]: (prev[type] ?? 0) + 1 }));
            sendSignal({ type: "ice-candidate", candidate: event.candidate });
          }
        };

        pc.onicecandidateerror = (event) => {
          const e = event as RTCPeerConnectionIceErrorEvent;
          setCandError(`${e.errorCode}: ${e.errorText}`);
        };

        pc.oniceconnectionstatechange = () => {
          setIceState(pc.iceConnectionState);
          // A failed ICE path can sometimes be recovered by re-gathering candidates,
          // which is also how a relay gets picked up if the direct path died.
          if (pc.iceConnectionState === "failed") {
            setError("Couldn't find a media path — retrying via relay…");
            try {
              pc.restartIce();
            } catch {
              // older browsers: nothing more we can do here
            }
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
            await flushPendingCandidates(pc);
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            sendSignal({ type: "answer", sdp: answer });
          } else if (msg.type === "answer") {
            await pc.setRemoteDescription(new RTCSessionDescription(msg.sdp));
            await flushPendingCandidates(pc);
          } else if (msg.type === "ice-candidate" && msg.candidate) {
            // addIceCandidate throws while remoteDescription is still null, and the
            // caller starts sending candidates the moment it sets its local offer —
            // so they routinely arrive before the offer is processed. Queue them
            // instead of dropping them, or ICE ends up with no remote candidates
            // and fails outright on any link slower than loopback.
            const rtype = (msg.candidate.candidate?.match(/ typ (\w+)/) ?? [])[1] ?? "unknown";
            setRemoteCandTypes((prev) => ({ ...prev, [rtype]: (prev[rtype] ?? 0) + 1 }));
            if (!pc.remoteDescription) {
              pendingCandidatesRef.current.push(msg.candidate);
            } else {
              try {
                await pc.addIceCandidate(new RTCIceCandidate(msg.candidate));
              } catch {
                // duplicate/expired candidate — safe to skip
              }
            }
          } else if (msg.type === "caption") {
            setCaptions((prev) => [...prev.slice(-19), { id: crypto.randomUUID(), mine: false, text: msg.translated }]);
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

    start();

    return () => {
      cancelled = true;
      callActiveRef.current = false;
      recognitionRef.current?.stop();
      wsRef.current?.close();
      pcRef.current?.close();
      localStreamRef.current?.getTracks().forEach((t) => t.stop());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId]);

  // Attach the incoming voice once BOTH the stream and the <audio> element exist.
  // If the browser refuses autoplay we surface a tap-to-enable button rather than
  // failing silently, which is what made calls look subtitle-only.
  useEffect(() => {
    const audio = remoteAudioRef.current;
    if (!remoteStream || !audio) return;
    audio.srcObject = remoteStream;
    audio.muted = false;
    audio.volume = 1;
    audio
      .play()
      .then(() => setNeedsAudioTap(false))
      .catch(() => setNeedsAudioTap(true));
  }, [remoteStream]);

  // Incoming-audio meter + link diagnostics, read from getStats() rather than Web Audio:
  // an AudioContext constructed outside a user gesture starts suspended, so an analyser
  // here reports silence forever even while audio is genuinely arriving.
  useEffect(() => {
    if (state !== "connected") return;
    let cancelled = false;
    let lastPackets = 0;

    const interval = setInterval(async () => {
      const pc = pcRef.current;
      if (!pc || cancelled) return;
      try {
        const report = await pc.getStats();
        let level: number | undefined;
        let packets = 0;
        report.forEach((r) => {
          if (r.type === "inbound-rtp" && r.kind === "audio") {
            level = r.audioLevel;
            packets = r.packetsReceived ?? 0;
          }
        });
        if (cancelled) return;
        const receiving = packets > lastPackets;
        lastPackets = packets;
        setMediaFlowing(packets > 0);
        // audioLevel is 0..1 already; scale so normal speech fills the bar.
        const normalized = Math.min(1, (level ?? 0) * 6);
        setRemoteLevel(normalized);
        setRemoteSpeaking(receiving && (level ?? 0) > 0.005);
      } catch {
        // stats are best-effort
      }
    }, 200);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [state]);

  function enableSound() {
    const audio = remoteAudioRef.current;
    if (!audio) return;
    audio.muted = false;
    audio.volume = 1;
    audio
      .play()
      .then(() => setNeedsAudioTap(false))
      .catch(() => setNeedsAudioTap(true));
  }

  // Live, automatic captions: as soon as the call connects, continuously listen to my
  // own mic via the browser's speech recognition, translate each finished sentence,
  // and push it to the other side as a subtitle — no button, no audio round-trip.
  useEffect(() => {
    if (state !== "connected") return;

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
      const result = event.results[event.results.length - 1];
      const text = result[0]?.transcript?.trim();
      if (!text) return;
      void (async () => {
        try {
          const translated = await translateText(text, theirLanguageRef.current);
          sendSignal({ type: "caption", original: text, translated });
        } catch {
          // a dropped caption isn't worth surfacing as an error mid-call
        }
      })();
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setCaptionsSupported(false);
      }
    };

    recognition.onend = () => {
      if (callActiveRef.current) {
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

  // Re-apply the recognition language live if the user changes their "You speak" pick mid-call.
  useEffect(() => {
    if (recognitionRef.current) {
      recognitionRef.current.lang = SPEECH_LOCALE[myLanguage];
    }
  }, [myLanguage]);

  function toggleMute() {
    const stream = localStreamRef.current;
    if (!stream) return;
    const nextMuted = !muted;
    stream.getAudioTracks().forEach((track) => (track.enabled = !nextMuted));
    setMuted(nextMuted);
  }

  function hangUp() {
    callActiveRef.current = false;
    recognitionRef.current?.stop();
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "hangup" }));
    }
    wsRef.current?.close();
    pcRef.current?.close();
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    setState("ended");
    onClose();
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

  const latestCaption = captions[captions.length - 1];

  return createPortal(
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[250] flex items-end justify-center bg-black/70 sm:items-center"
      >
        <audio ref={remoteAudioRef} autoPlay playsInline />

        <motion.div
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="flex h-[100svh] w-full max-w-lg flex-col overflow-hidden bg-surface pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)] shadow-2xl sm:h-[80svh] sm:rounded-lg sm:pb-0 sm:pt-0"
        >
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div>
              <p className="font-display text-lg">{otherPartyName}</p>
              <p className={`flex items-center gap-1.5 text-xs ${state === "connected" ? "text-emerald-600" : "text-muted"}`}>
                {statusLabel}
                {state === "connected" && !needsAudioTap && (
                  <span className="flex items-center gap-0.5" aria-label={remoteSpeaking ? "Speaking" : "Silent"}>
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        className="w-0.5 rounded-full bg-emerald-600"
                        animate={{ height: remoteSpeaking ? [3, 10, 5, 9, 3] : 3 }}
                        transition={remoteSpeaking ? { duration: 0.8, repeat: Infinity, delay: i * 0.12 } : { duration: 0.2 }}
                      />
                    ))}
                  </span>
                )}
              </p>
            </div>
            <Phone size={18} className="text-cobalt" />
          </div>

          {needsAudioTap && (
            <button
              onClick={enableSound}
              className="flex items-center justify-center gap-2 border-b border-border bg-saffron/15 px-4 py-2.5 text-sm font-medium text-saffron"
            >
              <Volume2 size={15} />
              Tap to hear {otherPartyName}
            </button>
          )}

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

          <div className="flex flex-1 flex-col justify-end gap-3 overflow-y-auto bg-[#141210] p-5">
            {!captionsSupported && (
              <p className="text-center text-xs text-white/50">Live captions need Chrome or Edge on this device.</p>
            )}
            {captions.length === 0 && captionsSupported && (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center text-sm text-white/40">
                <Volume2 size={22} className="text-white/25" />
                <p>You&apos;re hearing {otherPartyName}&apos;s real voice.</p>
                <p className="text-xs">Translated subtitles appear here as they speak.</p>
                {state === "connected" && (
                  <>
                    {/* Reads the incoming stream directly, so it moves even if your
                        speakers are muted — a quick way to tell "no audio arriving"
                        apart from "audio arriving but I can't hear it". */}
                    <div className="mt-3 h-1.5 w-40 overflow-hidden rounded-full bg-white/10">
                      <motion.div
                        className="h-full rounded-full bg-emerald-500"
                        animate={{ width: `${Math.round(remoteLevel * 100)}%` }}
                        transition={{ duration: 0.1 }}
                      />
                    </div>
                    <p className={`text-[11px] ${mediaFlowing ? "text-white/30" : "text-brick"}`}>
                      {!mediaFlowing
                        ? iceState === "failed"
                          ? "Media link failed"
                          : `Connecting audio — media link: ${iceState}`
                        : remoteSpeaking
                          ? "Receiving their audio"
                          : "Connected — waiting for them to speak"}
                    </p>

                    {/* Shown on screen (not just devtools) so a phone can be diagnosed too.
                        "mine" vs "theirs" tells you which side failed to produce a usable
                        path, which is what distinguishes a NAT problem from a config one. */}
                    {!mediaFlowing && (
                      <div className="mt-2 space-y-0.5 text-[10px] text-white/40">
                        <p>
                          my candidates:{" "}
                          {Object.keys(localCandTypes).length
                            ? Object.entries(localCandTypes).map(([k, v]) => `${k}×${v}`).join("  ")
                            : "none yet"}
                        </p>
                        <p>
                          their candidates:{" "}
                          {Object.keys(remoteCandTypes).length
                            ? Object.entries(remoteCandTypes).map(([k, v]) => `${k}×${v}`).join("  ")
                            : "none yet"}
                        </p>
                        <p>turn configured: {HAS_TURN ? "yes" : "no"}</p>
                        {candError && <p className="text-brick/80">ice error {candError}</p>}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
            {captions.slice(0, -1).map((c) => (
              <p key={c.id} className="text-right text-sm text-white/35">
                {c.text}
              </p>
            ))}
            {latestCaption && (
              <motion.p
                key={latestCaption.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-start gap-2 text-right text-xl font-medium leading-snug text-white"
              >
                <Subtitles size={18} className="mt-1 shrink-0 text-saffron" />
                <span className="flex-1">{latestCaption.text}</span>
              </motion.p>
            )}
          </div>

          {error && <p className="px-5 py-2 text-center text-xs text-brick">{error}</p>}

          <div className="flex items-center justify-center gap-6 border-t border-border p-5">
            <button
              onClick={toggleMute}
              aria-label={muted ? "Unmute" : "Mute"}
              className={`flex h-12 w-12 items-center justify-center rounded-full border transition-colors ${muted ? "border-brick text-brick" : "border-border-strong text-muted hover:border-cobalt hover:text-cobalt"}`}
            >
              {muted ? <MicOff size={18} /> : <Mic size={18} />}
            </button>

            <button
              onClick={hangUp}
              aria-label="Hang up"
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
