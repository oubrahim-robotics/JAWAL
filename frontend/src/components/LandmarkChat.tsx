"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Mic, Square, Volume2 } from "lucide-react";
import { askLandmark, resolveAudioUrl } from "@/lib/api";
import { ChatTurn, LanguageCode, ScanResult } from "@/lib/types";

export default function LandmarkChat({ result }: { result: ScanResult }) {
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [recording, setRecording] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement>(null);
  const startedAtRef = useRef<number>(0);

  function pickMimeType(): string | undefined {
    const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];
    return candidates.find((type) => MediaRecorder.isTypeSupported(type));
  }

  async function startRecording() {
    if (recording || thinking) return;
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          channelCount: 1,
          sampleRate: 48000,
        },
      });
      const mimeType = pickMimeType();
      const recorder = new MediaRecorder(stream, {
        ...(mimeType ? { mimeType } : {}),
        audioBitsPerSecond: 128000,
      });
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        void handleAsk();
      };
      mediaRecorderRef.current = recorder;
      startedAtRef.current = Date.now();
      recorder.start();
      setRecording(true);
    } catch {
      setError("Microphone access is required to ask a question.");
    }
  }

  function stopRecording() {
    mediaRecorderRef.current?.stop();
    mediaRecorderRef.current = null;
  }

  async function handleAsk() {
    setRecording(false);
    const heldMs = Date.now() - startedAtRef.current;
    const blob = new Blob(chunksRef.current, { type: chunksRef.current[0]?.type || "audio/webm" });
    chunksRef.current = [];

    // Anything under ~0.7s is almost always an accidental tap, and sending it to Whisper
    // is what produces nonsense transcripts.
    if (heldMs < 700 || blob.size < 2000) {
      setError("Hold the button while you speak, then release.");
      return;
    }

    setThinking(true);
    try {
      const response = await askLandmark(
        blob,
        {
          landmarkName: result.landmark_name,
          persona: result.persona,
          eraOrStyle: result.era_or_style,
          historicalContext: result.historical_context,
        },
        result.language as LanguageCode,
        turns
      );
      setTurns((prev) => [
        ...prev,
        { role: "user", content: response.question },
        { role: "assistant", content: response.answer },
      ]);
      const audio = audioRef.current;
      if (audio) {
        audio.src = resolveAudioUrl(response.audio_url) ?? response.audio_url;
        audio.play().catch(() => {});
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't get an answer, try again.");
    } finally {
      setThinking(false);
    }
  }

  return (
    <div className="panel-raised p-6">
      <audio ref={audioRef} />
      <p className="eyebrow mb-4 flex items-center gap-2 text-sm text-cobalt">
        <Volume2 size={15} />
        Ask {result.persona}
      </p>

      {turns.length > 0 && (
        <div className="mb-4 flex max-h-60 flex-col gap-3 overflow-y-auto pr-1">
          {turns.map((turn, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className={`text-sm ${turn.role === "user" ? "self-end text-right" : "self-start text-left"}`}
            >
              <p className="text-[10px] uppercase tracking-wide text-muted">{turn.role === "user" ? "You asked" : result.persona}</p>
              <p className={`mt-0.5 max-w-[90%] border px-3.5 py-2 ${turn.role === "user" ? "border-cobalt bg-cobalt/5" : "border-saffron bg-saffron/5"}`}>
                {turn.content}
              </p>
            </motion.div>
          ))}
        </div>
      )}

      {error && <p className="mb-3 text-sm text-brick">{error}</p>}

      <button
        onPointerDown={startRecording}
        onPointerUp={stopRecording}
        onPointerLeave={() => recording && stopRecording()}
        disabled={thinking}
        className={`flex w-full items-center justify-center gap-2 py-3.5 text-sm font-medium transition-colors disabled:opacity-50 ${
          recording ? "bg-brick text-white" : "bg-cobalt text-white hover:bg-cobalt-light"
        }`}
      >
        {recording ? <Square size={16} /> : <Mic size={16} />}
        {recording ? "Listening…" : thinking ? "Thinking…" : turns.length > 0 ? "Hold to ask another question" : "Hold to ask a question"}
      </button>
    </div>
  );
}
