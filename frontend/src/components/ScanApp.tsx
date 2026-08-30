"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import CameraCapture from "@/components/CameraCapture";
import DemoPicker from "@/components/DemoPicker";
import GamificationHeader from "@/components/GamificationHeader";
import LanguageSelector from "@/components/LanguageSelector";
import ResultCard from "@/components/ResultCard";
import { fetchDemoLandmarks, fetchDemoScan, resolveAudioUrl, scanImage } from "@/lib/api";
import { recordScan } from "@/lib/accountApi";
import { DemoLandmarkOption, LanguageCode, ScanResult, ScanType } from "@/lib/types";
import { useAuth } from "./AuthProvider";
import { useLocale } from "./LocaleProvider";

type ViewState = "home" | "loading" | "result" | "error";

const fade = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
  transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] as const },
};

export default function ScanApp() {
  const { user, setUser } = useAuth();
  const { dict: t } = useLocale();
  const searchParams = useSearchParams();
  const [view, setView] = useState<ViewState>("home");
  const [language, setLanguage] = useState<LanguageCode>("en");
  const [demoMode, setDemoMode] = useState(false);
  const [scanTypeHint, setScanTypeHint] = useState<ScanType | undefined>(undefined);
  const [demoLandmarks, setDemoLandmarks] = useState<DemoLandmarkOption[]>([]);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isNewBadge, setIsNewBadge] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const autoTriggered = useRef(false);

  useEffect(() => {
    if (demoMode && demoLandmarks.length === 0) {
      fetchDemoLandmarks()
        .then(setDemoLandmarks)
        .catch(() => setDemoLandmarks([]));
    }
  }, [demoMode, demoLandmarks.length]);

  useEffect(() => {
    const landmarkId = searchParams.get("landmark");
    if (!landmarkId || autoTriggered.current) return;
    autoTriggered.current = true;
    setDemoMode(true);
    handleDemoPick(landmarkId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  async function applyScanResult(scanResult: ScanResult) {
    try {
      const recorded = await recordScan({
        landmarkId: scanResult.matched_landmark_id,
        landmarkName: scanResult.landmark_name,
        scanType: scanResult.scan_type,
        language: scanResult.language,
        xpAwarded: scanResult.xp_awarded,
        badgeUnlocked: scanResult.badge_unlocked,
        source: scanResult.source,
      });
      if (user) setUser({ ...user, xp: recorded.xp, badges: recorded.badges });
      setIsNewBadge(recorded.isNewBadge);
    } catch {
      setIsNewBadge(false);
    }
    setResult(scanResult);
    setAudioUrl(resolveAudioUrl(scanResult.audio_url));
    setView("result");
  }

  async function handleCapture(blob: Blob) {
    setView("loading");
    setErrorMessage(null);
    try {
      const scanResult = await scanImage(blob, language, scanTypeHint);
      await applyScanResult(scanResult);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : t.scanApp.genericError);
      setView("error");
    }
  }

  async function handleDemoPick(landmarkId: string) {
    setView("loading");
    setErrorMessage(null);
    try {
      const scanResult = await fetchDemoScan(landmarkId, language);
      await applyScanResult(scanResult);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : t.scanApp.demoUnavailable);
      setView("error");
    }
  }

  function resetHome() {
    setResult(null);
    setAudioUrl(null);
    setErrorMessage(null);
    setView("home");
  }

  return (
    <main className="relative flex-1 py-8 lg:py-12 overflow-hidden">
      <div className="grid-fade absolute inset-0 pointer-events-none" />
      <div className="app-container relative">
      <div className="mb-8 flex items-center justify-between gap-5 border-b border-border pb-5">
        <div>
          <p className="eyebrow text-cobalt text-sm">{t.scanApp.demoModeSubtitle}</p>
          <h1 className="font-display text-3xl lg:text-5xl">{t.nav.scan}</h1>
        </div>
        <GamificationHeader xp={user?.xp ?? 0} badgeCount={user?.badges.length ?? 0} />
      </div>

      <AnimatePresence mode="wait">
        {view === "result" && result ? (
          <motion.div key="result" {...fade} className="w-full">
            <ResultCard result={result} audioUrl={audioUrl} isNewBadge={isNewBadge} onScanAgain={resetHome} />
          </motion.div>
        ) : (
          <motion.div key={view} {...fade} className="w-full">
            <div className="mb-4 flex flex-wrap items-center gap-2.5">
              <button
                onClick={() => setDemoMode((v) => !v)}
                data-tour="page-scan-demo-toggle"
                className={`flex shrink-0 items-center gap-2 border px-3 py-2 text-xs font-medium transition-colors ${
                  demoMode ? "border-cobalt bg-cobalt/5 text-cobalt" : "border-border bg-surface-raised text-muted"
                }`}
              >
                <span className={`relative h-5 w-9 shrink-0 border transition-colors ${demoMode ? "bg-cobalt border-cobalt" : "bg-surface border-border-strong"}`}>
                  <motion.span
                    className="absolute top-0.5 h-3.5 w-3.5 bg-surface"
                    animate={{ x: demoMode ? 18 : 3 }}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  />
                </span>
                {t.scanApp.demoModeTitle}
              </button>

              {!demoMode && (
                <div className="flex shrink-0 gap-2">
                  {(["Macro", "Micro"] as ScanType[]).map((type) => (
                    <button
                      key={type}
                      onClick={() => setScanTypeHint(scanTypeHint === type ? undefined : type)}
                      className={`px-3 py-2 text-xs font-medium border transition-colors ${
                        scanTypeHint === type
                          ? "bg-cobalt text-surface border-cobalt"
                          : "bg-surface text-muted border-border"
                      }`}
                    >
                      {type === "Macro" ? t.scanApp.macroScan : t.scanApp.microScan}
                    </button>
                  ))}
                </div>
              )}

              <div className="min-w-[160px] flex-1">
                <LanguageSelector value={language} onChange={setLanguage} />
              </div>
            </div>

            <section className="relative w-full overflow-hidden bg-black" style={{ height: "min(74vh, 760px)" }}>
              {view === "home" && !demoMode && <CameraCapture onCapture={(blob) => handleCapture(blob)} />}

              {view === "home" && demoMode && (
                <div className="flex h-full items-center justify-center p-6">
                  <DemoPicker landmarks={demoLandmarks} onPick={handleDemoPick} loading={false} />
                </div>
              )}

              {view === "loading" && (
                <div className="flex h-full flex-col items-center justify-center gap-4">
                  <div className="h-10 w-10 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  <p className="eyebrow text-sm text-white/70">{t.scanApp.loadingText}</p>
                </div>
              )}

              {view === "error" && (
                <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
                  <p className="text-sm text-white">{errorMessage}</p>
                  {!demoMode && <p className="text-xs text-white/60">{t.scanApp.networkHint}</p>}
                  <button
                    onClick={resetHome}
                    className="border border-white/40 px-5 py-2 text-sm font-medium text-white hover:bg-white hover:text-black transition-colors"
                  >
                    {t.scanApp.tryAgain}
                  </button>
                </div>
              )}
            </section>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </main>
  );
}
