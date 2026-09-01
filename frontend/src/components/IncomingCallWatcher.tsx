"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Phone, PhoneIncoming, PhoneOff } from "lucide-react";
import { fetchCurrentGuide, fetchGuideConversations, fetchTouristConversations } from "@/lib/guideApi";
import { useAuth } from "./AuthProvider";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
const POLL_MS = 2000;
const ROOM_REFRESH_MS = 30000;

interface Room {
  id: string;
  otherPartyName: string;
  threadHref: string;
}

export default function IncomingCallWatcher() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [ringing, setRinging] = useState<Room | null>(null);
  const dismissedRef = useRef<Set<string>>(new Set());
  const ringToneRef = useRef<{ ctx: AudioContext; interval: ReturnType<typeof setInterval> } | null>(null);

  // Build the list of conversation rooms this viewer could be called in.
  const loadRooms = useCallback(async () => {
    try {
      if (user) {
        const conversations = await fetchTouristConversations();
        setRooms(
          conversations.map((c) => ({
            id: c.id,
            otherPartyName: c.guide.displayName,
            threadHref: `/messages/${c.id}`,
          }))
        );
        return;
      }
      const guide = await fetchCurrentGuide().catch(() => null);
      if (guide) {
        const conversations = await fetchGuideConversations();
        setRooms(
          conversations.map((c) => ({
            id: c.id,
            otherPartyName: c.user.displayName,
            threadHref: `/guide/messages/${c.id}`,
          }))
        );
        return;
      }
      setRooms([]);
    } catch {
      // stay with whatever we last knew
    }
  }, [user]);

  useEffect(() => {
    if (loading) return;
    loadRooms();
    const interval = setInterval(loadRooms, ROOM_REFRESH_MS);
    return () => clearInterval(interval);
  }, [loading, loadRooms]);

  // Poll for any room that has someone waiting in it.
  useEffect(() => {
    if (rooms.length === 0) return;
    let cancelled = false;

    async function poll() {
      try {
        const res = await fetch(`${API_BASE}/api/call/active`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ room_ids: rooms.map((r) => r.id) }),
        });
        const data = await res.json();
        if (cancelled) return;

        const ringingIds: string[] = data.ringing ?? [];
        // Anything no longer ringing becomes eligible to ring again later.
        dismissedRef.current.forEach((id) => {
          if (!ringingIds.includes(id)) dismissedRef.current.delete(id);
        });

        const hit = rooms.find(
          (r) =>
            ringingIds.includes(r.id) &&
            !dismissedRef.current.has(r.id) &&
            // Don't ring on the thread you're already in — that page shows its own call UI.
            !pathname?.includes(r.id)
        );
        setRinging(hit ?? null);
      } catch {
        // ignore transient failures
      }
    }

    poll();
    const interval = setInterval(poll, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [rooms, pathname]);

  // Synthesized ringtone while a call is pending.
  useEffect(() => {
    if (!ringing) {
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
  }, [ringing]);

  function accept() {
    if (!ringing) return;
    const target = ringing.threadHref;
    setRinging(null);
    router.push(`${target}?call=1`);
  }

  function decline() {
    if (!ringing) return;
    dismissedRef.current.add(ringing.id);
    setRinging(null);
  }

  return (
    <AnimatePresence>
      {ringing && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[280] flex flex-col items-center justify-center gap-8 bg-black/90 text-white"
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
            <p className="mt-1 font-display text-3xl">{ringing.otherPartyName}</p>
          </div>
          <div className="flex items-center gap-6">
            <button
              onClick={decline}
              aria-label="Decline call"
              className="flex h-16 w-16 items-center justify-center rounded-full bg-brick text-white hover:bg-brick/90"
            >
              <PhoneOff size={24} />
            </button>
            <button
              onClick={accept}
              aria-label="Accept call"
              className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500 text-white hover:bg-emerald-600"
            >
              <Phone size={24} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
