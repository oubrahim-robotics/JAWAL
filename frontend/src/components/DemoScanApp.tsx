"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";
import DemoPicker from "@/components/DemoPicker";
import LanguageSelector from "@/components/LanguageSelector";
import ResultCard from "@/components/ResultCard";
import { fetchDemoLandmarks, fetchDemoScan, resolveAudioUrl } from "@/lib/api";
import { recordScan } from "@/lib/accountApi";
import { DemoLandmarkOption, LanguageCode, ScanResult } from "@/lib/types";
import { useAuth } from "./AuthProvider";
import { useLocale } from "./LocaleProvider";

type ViewState = "pick" | "loading" | "result" | "error";

const fade = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
  transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] as const },
};

export default function DemoScanApp({
  onResult,
  continueLabel,
  onContinue,
}: {
  onResult?: (result: ScanResult) => void;
  continueLabel?: string;
  onContinue?: () => void;
} = {}) {
  const { user, setUser } = useAuth();
  const { dict: t } = useLocale();
  const [view, setView] = useState<ViewState>("pick");
  const [language, setLanguage] = useState<LanguageCode>("en");
  const [landmarks, setLandmarks] = useState<DemoLandmarkOption[]>([]);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isNewBadge, setIsNewBadge] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    fetchDemoLandmarks()
      .then(setLandmarks)
      .catch(() => setLandmarks([]));
  }, []);

  async function handlePick(landmarkId: string) {
    setView("loading");
    setErrorMessage(null);
    try {
      const scanResult = await fetchDemoScan(landmarkId, language);

      if (user) {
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
          setUser({ ...user, xp: recorded.xp, badges: recorded.badges });
          setIsNewBadge(recorded.isNewBadge);
        } catch {
          setIsNewBadge(false);
        }
      }

      setResult(scanResult);
      setAudioUrl(resolveAudioUrl(scanResult.audio_url));
      setView("result");
      onResult?.(scanResult);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : t.scanApp.demoUnavailable);
      setView("error");
    }
  }

  function reset() {
    setResult(null);
    setAudioUrl(null);
    setErrorMessage(null);
    setView("pick");
  }

  return (
    <div className="w-full flex flex-col items-center gap-6">
      <AnimatePresence mode="wait">
        {view === "result" && result ? (
          <motion.div key="result" {...fade} className="w-full flex flex-col items-center gap-4">
            <ResultCard result={result} audioUrl={audioUrl} isNewBadge={isNewBadge} onScanAgain={reset} />
            {onContinue && (
              <button
                onClick={onContinue}
                className="w-full max-w-sm bg-cobalt py-3.5 text-sm font-medium text-white hover:bg-cobalt-light transition-colors"
              >
                {continueLabel ?? "Continue"}
              </button>
            )}
            {!user && (
              <div className="w-full max-w-sm border border-dashed border-cobalt px-4 py-3 text-center">
                <p className="text-sm">
                  <Link href="/register" className="text-cobalt underline underline-offset-4">
                    {t.scanApp.signInToSave}
                  </Link>
                  {t.scanApp.signInToSaveSuffix}
                </p>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div key={view} {...fade} className="w-full flex flex-col items-center gap-6">
            <LanguageSelector value={language} onChange={setLanguage} />

            {view === "pick" && <DemoPicker landmarks={landmarks} onPick={handlePick} loading={false} />}

            {view === "loading" && (
              <div className="flex flex-col items-center gap-4 py-16">
                <div className="h-10 w-10 rounded-full border-2 border-cobalt border-t-transparent animate-spin" />
                <p className="eyebrow text-sm text-muted">{t.scanApp.loadingText}</p>
              </div>
            )}

            {view === "error" && (
              <div className="w-full max-w-sm flex flex-col items-center gap-4 border border-dashed border-brick px-4 py-6 text-center">
                <p className="text-sm text-brick">{errorMessage}</p>
                <button
                  onClick={reset}
                  className="border border-border-strong px-5 py-2 text-sm font-medium hover:bg-border-strong hover:text-surface transition-colors"
                >
                  {t.scanApp.tryAgain}
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
