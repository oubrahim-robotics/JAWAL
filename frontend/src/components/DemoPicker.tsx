"use client";

import { DemoLandmarkOption } from "@/lib/types";
import { useLocale } from "./LocaleProvider";

interface DemoPickerProps {
  landmarks: DemoLandmarkOption[];
  onPick: (landmarkId: string) => void;
  loading: boolean;
}

export default function DemoPicker({ landmarks, onPick, loading }: DemoPickerProps) {
  const { dict: t } = useLocale();

  return (
    <div className="w-full max-w-sm flex flex-col gap-3">
      <p className="eyebrow text-center text-sm text-cobalt">{t.scanApp.demoPickerHeading}</p>
      <div className="grid grid-cols-2 border-t border-l rtl:border-l-0 rtl:border-r border-border">
        {landmarks.map((lm) => (
          <button
            key={lm.id}
            onClick={() => onPick(lm.id)}
            disabled={loading}
            className="flex flex-col items-start gap-1 border-r rtl:border-r-0 rtl:border-l border-b border-border bg-surface px-4 py-3.5 text-left rtl:text-right hover:bg-surface-raised disabled:opacity-40 transition-colors"
          >
            <span className="text-[10px] uppercase tracking-wide text-saffron">
              {lm.scan_type === "Macro" ? t.scanApp.macroScan : t.scanApp.microScan}
            </span>
            <span className="font-display text-sm leading-tight">{lm.landmark_name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
