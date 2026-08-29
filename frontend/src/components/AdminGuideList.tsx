"use client";

import { useState } from "react";
import { updateGuideStatus } from "@/lib/guideApi";
import { AdminGuideDTO } from "@/lib/types";
import { GUIDE_QUIZ, GUIDE_QUIZ_CORRECT_ANSWERS } from "@/lib/guideQuiz";
import { useLocale } from "./LocaleProvider";
import { Ban, Check, Eye, ExternalLink, Languages, MapPin, ShieldCheck, Trash2, UserRound, X } from "lucide-react";

const STATUS_LABEL_KEY = {
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
} as const;

export default function AdminGuideList({ initialGuides }: { initialGuides: AdminGuideDTO[] }) {
  const { dict: t } = useLocale();
  const [guides, setGuides] = useState(initialGuides);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [selected, setSelected] = useState<AdminGuideDTO | null>(null);

  async function handleStatus(id: string, status: "APPROVED" | "REJECTED") {
    setBusyId(id);
    try {
      const updated = await updateGuideStatus(id, status);
      setGuides((prev) => prev.map((g) => (g.id === id ? { ...g, status: updated.status } : g)));
    } finally {
      setBusyId(null);
    }
  }
  async function remove(guide: AdminGuideDTO) { if (!window.confirm(`Delete ${guide.displayName} permanently?`)) return; const res = await fetch(`/api/admin/guides/${guide.id}`, { method: "DELETE" }); if (res.ok) { setGuides(prev => prev.filter(item => item.id !== guide.id)); setSelected(null); } }

  if (guides.length === 0) {
    return <p className="text-sm text-muted">{t.admin.noPending}</p>;
  }

  return (
    <div className="panel-raised w-full overflow-hidden">
      <div className="hidden grid-cols-[1.4fr_.8fr_.7fr_auto] gap-5 border-b border-border bg-background/70 px-6 py-3 text-xs uppercase tracking-wider text-muted md:grid"><span>Guide</span><span>Location</span><span>Status</span><span>Actions</span></div>
      {guides.map((guide) => (
        <div key={guide.id} className="grid gap-4 border-b border-border p-5 last:border-0 md:grid-cols-[1.4fr_.8fr_.7fr_auto] md:items-center md:px-6">
          <div className="flex min-w-0 items-center gap-3"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-background text-cobalt"><UserRound size={19}/></span><div className="min-w-0"><p className="font-medium">{guide.displayName}</p><p className="truncate text-xs text-muted">{guide.email}</p><p className="mt-1 line-clamp-1 text-xs text-muted">{guide.bio}</p></div></div>
          <div className="flex items-center gap-2 text-sm text-muted"><MapPin size={15}/>{guide.area}</div>
          <div><span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs ${guide.status === "APPROVED" ? "bg-green-100 text-green-800" : guide.status === "REJECTED" ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-800"}`}>{guide.status === "APPROVED" && <ShieldCheck size={13}/>} {t.admin[STATUS_LABEL_KEY[guide.status]]}</span><p className="mt-2 flex items-center gap-1 text-xs text-muted"><Languages size={13}/>{guide.languages.length} languages · Quiz {guide.quizScore ?? "—"}/4</p></div>
          <div className="flex gap-2">
            <button onClick={() => setSelected(guide)} className="icon-action" aria-label="View guide"><Eye size={16}/></button>
          {guide.status === "PENDING" && (<>
              <button
                onClick={() => handleStatus(guide.id, "APPROVED")}
                disabled={busyId === guide.id}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-saffron text-white hover:bg-saffron-light disabled:opacity-50"
                aria-label={t.admin.approve}
              >
                <Check size={17}/>
              </button>
              <button
                onClick={() => handleStatus(guide.id, "REJECTED")}
                disabled={busyId === guide.id}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-brick text-brick hover:bg-brick hover:text-white disabled:opacity-50"
                aria-label={t.admin.reject}
              >
                <X size={17}/>
              </button>
          </>)}
          {guide.status === "APPROVED" && <button onClick={() => handleStatus(guide.id, "REJECTED")} className="icon-action text-brick" aria-label="Ban guide"><Ban size={16}/></button>}
          <button onClick={() => remove(guide)} className="icon-action text-brick" aria-label="Delete guide"><Trash2 size={16}/></button>
          </div>
        </div>
      ))}
      {selected?.cinDocumentUrl && <a href={selected.cinDocumentUrl} target="_blank" rel="noreferrer" className="fixed bottom-8 left-1/2 z-[90] flex -translate-x-1/2 items-center gap-2 bg-cobalt px-5 py-3 text-sm font-medium text-white shadow-xl"><ExternalLink size={16}/>Open CIN document</a>}
      {selected && <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/55 p-4" onMouseDown={e => { if (e.target === e.currentTarget) setSelected(null); }}><div className="w-full max-w-2xl bg-surface p-7 shadow-2xl"><div className="flex justify-between"><div><p className="eyebrow text-sm text-cobalt">Guide application</p><h2 className="font-display text-3xl">{selected.displayName}</h2></div><button onClick={() => setSelected(null)} className="icon-action"><X size={18}/></button></div><div className="mt-6 grid gap-5 sm:grid-cols-2"><div><p className="text-xs text-muted">Email</p><p>{selected.email}</p></div><div><p className="text-xs text-muted">Area</p><p>{selected.area}</p></div><div className="sm:col-span-2"><p className="text-xs text-muted">Biography</p><p className="mt-1 text-sm leading-relaxed">{selected.bio}</p></div><div><p className="text-xs text-muted">Languages</p><p className="text-sm">{selected.languages.join(", ") || "—"}</p></div><div><p className="text-xs text-muted">Specialties</p><p className="text-sm">{selected.specialties.join(", ") || "—"}</p></div><div><p className="text-xs text-muted">Price range</p><p className="text-sm">{selected.priceRange || "—"}</p></div></div>{!!selected.quizAnswers?.length && <div className="mt-6 border-t border-border pt-6"><p className="mb-1 text-xs text-muted">Qualification quiz</p><p className="mb-4 text-sm">Score: {selected.quizScore ?? "—"}/{GUIDE_QUIZ.length} · {selected.quizPassed ? "Passed" : "Failed"}</p><div className="space-y-4">{GUIDE_QUIZ.map((item, questionIndex) => { const chosen = selected.quizAnswers![questionIndex]; const correct = GUIDE_QUIZ_CORRECT_ANSWERS[questionIndex]; return <div key={item.q}><p className="text-sm font-medium">{questionIndex + 1}. {item.q}</p><div className="mt-1.5 grid gap-1.5">{item.a.map((answer, answerIndex) => { const isChosen = chosen === answerIndex; const isCorrect = correct === answerIndex; return <p key={answer} className={`px-3 py-1.5 text-xs ${isChosen && isCorrect ? "bg-green-100 text-green-800" : isChosen && !isCorrect ? "bg-red-100 text-red-800" : isCorrect ? "text-green-700" : "text-muted"}`}>{isChosen ? "● " : "○ "}{answer}{isCorrect ? " (correct)" : ""}</p>; })}</div></div>; })}</div></div>}{selected.status === "PENDING" &&<div className="mt-7 flex gap-3 border-t border-border pt-6"><button onClick={() => { handleStatus(selected.id, "APPROVED"); setSelected(null); }} className="flex items-center gap-2 bg-saffron px-5 py-3 text-sm text-white"><Check size={16}/>Approve</button><button onClick={() => { handleStatus(selected.id, "REJECTED"); setSelected(null); }} className="flex items-center gap-2 border border-brick px-5 py-3 text-sm text-brick"><X size={16}/>Reject</button></div>}</div></div>}
    </div>
  );
}
