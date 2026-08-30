"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, MessageCircle, RotateCcw, Sparkles, X } from "lucide-react";
import { FormEvent, useEffect, useRef, useState } from "react";

type Message = { role: "user" | "assistant"; content: string };
const welcome: Message = { role: "assistant", content: "Salam! I’m Jwala, your Morocco travel companion. Ask me about places, culture, guides, stays, or how to use Jowal." };
const suggestions = ["What can I scan?", "Plan a day in Casablanca", "How do guide bookings work?"];

export default function ChatAssistant() {
  const [open, setOpen] = useState(false); const [messages, setMessages] = useState<Message[]>([welcome]); const [input, setInput] = useState(""); const [loading, setLoading] = useState(false); const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => { if (open) endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading, open]);

  async function send(text: string) {
    const content = text.trim(); if (!content || loading) return;
    const next = [...messages, { role: "user" as const, content }]; setMessages(next); setInput(""); setLoading(true);
    try { const response = await fetch("/api/assistant", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next.slice(1) }) }); const data = await response.json(); if (!response.ok) throw new Error(data.error); setMessages(current => [...current, { role: "assistant", content: data.message }]); }
    catch (error) { setMessages(current => [...current, { role: "assistant", content: error instanceof Error ? error.message : "I couldn’t reply right now." }]); }
    finally { setLoading(false); }
  }
  function submit(event: FormEvent) { event.preventDefault(); send(input); }

  return <div className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] right-4 z-[70] lg:bottom-5 lg:right-5" dir="ltr">
    {/* On phones the panel is a full-screen sheet: a floating card at this size collided
        with the bottom nav and the floating music/tour buttons. From lg up it goes back
        to being a card anchored above the mascot button. */}
    <AnimatePresence>{open && <motion.section initial={{ opacity: 0, y: 18, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: .97 }} transition={{ duration: .22 }} className="fixed inset-0 z-[80] flex flex-col overflow-hidden border-border bg-surface-raised lg:absolute lg:inset-auto lg:bottom-16 lg:right-0 lg:z-auto lg:h-[min(620px,calc(100svh-110px))] lg:w-[min(390px,calc(100vw-28px))] lg:rounded-[24px] lg:border lg:shadow-[0_24px_90px_rgba(23,19,15,.28)]">
      <header className="flex items-center gap-3 bg-foreground px-4 py-3.5 pt-[calc(0.875rem+env(safe-area-inset-top))] text-white lg:pt-3.5"><img src="/jowal-assistant.png" alt="Jwala assistant" className="h-12 w-12 shrink-0 object-contain" /><div className="min-w-0 flex-1"><div className="flex items-center gap-1.5"><h2 className="font-medium">Jwala</h2><Sparkles size={13} className="text-red-300"/></div><p className="text-xs text-white/55">Jowal travel assistant</p></div><button onClick={() => { setMessages([welcome]); setInput(""); }} className="flex h-9 w-9 items-center justify-center rounded-full text-white/60 hover:bg-white/10 hover:text-white" aria-label="New conversation"><RotateCcw size={16}/></button><button onClick={() => setOpen(false)} className="flex h-9 w-9 items-center justify-center rounded-full text-white/60 hover:bg-white/10 hover:text-white" aria-label="Close assistant"><X size={18}/></button></header>
      <div className="flex-1 overflow-y-auto px-4 py-5"><div className="space-y-4">{messages.map((message, index) => <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} key={`${index}-${message.role}`} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}><div className={`max-w-[84%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${message.role === "user" ? "rounded-br-md bg-cobalt text-white" : "rounded-bl-md bg-background text-foreground"}`}>{message.content}</div></motion.div>)}{loading && <div className="flex gap-1 rounded-2xl rounded-bl-md bg-background px-4 py-4 w-fit">{[0,1,2].map(i => <motion.span key={i} className="h-1.5 w-1.5 rounded-full bg-muted" animate={{ y: [0,-5,0] }} transition={{ repeat: Infinity, duration: .7, delay: i*.12 }}/>)}</div>}<div ref={endRef}/></div>{messages.length === 1 && <div className="mt-5 flex flex-wrap gap-2">{suggestions.map(suggestion => <button key={suggestion} onClick={() => send(suggestion)} className="rounded-full border border-border px-3 py-2 text-left text-xs text-muted hover:border-cobalt hover:text-cobalt">{suggestion}</button>)}</div>}</div>
      <form onSubmit={submit} className="border-t border-border p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:pb-3"><div className="flex items-end gap-2 rounded-2xl bg-background p-2 pl-4"><textarea value={input} onChange={e => setInput(e.target.value.slice(0, 2000))} onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(e); } }} rows={1} placeholder="Ask Jwala anything…" className="max-h-24 min-h-10 flex-1 resize-none bg-transparent py-2 text-sm outline-none"/><button type="submit" disabled={!input.trim() || loading} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cobalt text-white disabled:opacity-35" aria-label="Send message"><ArrowUp size={18}/></button></div><p className="mt-2 text-center text-[10px] text-muted">AI can make mistakes. Confirm important travel details.</p></form>
    </motion.section>}</AnimatePresence>
    <motion.button whileHover={{ scale: 1.06 }} whileTap={{ scale: .94 }} onClick={() => setOpen(value => !value)} className={`relative h-20 w-20 items-center justify-center bg-transparent text-foreground drop-shadow-[0_10px_18px_rgba(23,19,15,.28)] ${open ? "hidden lg:flex" : "flex"}`} aria-label={open ? "Close travel assistant" : "Open travel assistant"}>{open ? <X size={28}/> : <img src="/jowal-assistant.png" alt="" className="h-full w-full object-contain"/>}<span className="absolute right-1 top-2 h-3 w-3 rounded-full border-2 border-surface bg-green-500"/></motion.button>
  </div>;
}
