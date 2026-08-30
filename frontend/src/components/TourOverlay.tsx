"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Sparkles, X } from "lucide-react";
import { useTour } from "./TourProvider";

const PADDING = 8;

function getVisibleRect(token: string): DOMRect | null {
  const nodes = document.querySelectorAll(`[data-tour~="${token}"]`);
  for (const node of Array.from(nodes)) {
    const rect = node.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) return rect;
  }
  return null;
}

export default function TourOverlay() {
  const tour = useTour();
  const [mounted, setMounted] = useState(false);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const skipGuard = useRef(0);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!tour.active) return;
    const target = tour.step.target;
    if (!target) {
      setRect(null);
      skipGuard.current = 0;
      return;
    }

    const node = document.querySelector(`[data-tour~="${target}"]`);
    node?.scrollIntoView({ behavior: "smooth", block: "center" });

    const measure = () => setRect(getVisibleRect(target));
    const raf1 = requestAnimationFrame(() => requestAnimationFrame(measure));

    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      cancelAnimationFrame(raf1);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [tour.active, tour.stepIndex, tour.step.target]);

  useEffect(() => {
    if (!tour.active || !tour.step.target) return;
    if (rect) {
      skipGuard.current = 0;
      return;
    }
    if (skipGuard.current >= tour.totalSteps) return;
    const timer = setTimeout(() => {
      skipGuard.current += 1;
      tour.next();
    }, 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rect, tour.active, tour.stepIndex]);

  if (!mounted || !tour.active) return null;

  const isCentered = !tour.step.target || !rect;

  let tooltipStyle: React.CSSProperties = {};
  let placement: "top" | "bottom" = "bottom";
  if (rect) {
    const spaceBelow = window.innerHeight - rect.bottom;
    placement = spaceBelow < 220 ? "top" : "bottom";
    const maxLeft = Math.max(16, window.innerWidth - 336);
    const left = Math.min(Math.max(rect.left, 16), maxLeft);
    tooltipStyle = {
      left,
      top: placement === "bottom" ? rect.bottom + 16 : undefined,
      bottom: placement === "top" ? window.innerHeight - rect.top + 16 : undefined,
    };
  }

  return createPortal(
    <AnimatePresence>
      <motion.div
        key="tour-root"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[300]"
      >
        {rect ? (
          <>
            <div
              className="fixed inset-x-0 top-0 bg-black/65 transition-all duration-300"
              style={{ height: Math.max(rect.top - PADDING, 0) }}
            />
            <div
              className="fixed inset-x-0 bottom-0 bg-black/65 transition-all duration-300"
              style={{ top: rect.bottom + PADDING }}
            />
            <div
              className="fixed bg-black/65 transition-all duration-300"
              style={{ top: rect.top - PADDING, left: 0, width: Math.max(rect.left - PADDING, 0), height: rect.height + PADDING * 2 }}
            />
            <div
              className="fixed bg-black/65 transition-all duration-300"
              style={{ top: rect.top - PADDING, left: rect.right + PADDING, right: 0, height: rect.height + PADDING * 2 }}
            />
            <div
              className="pointer-events-none fixed rounded-lg ring-2 ring-cobalt shadow-[0_0_0_4px_rgba(37,99,235,0.25)] transition-all duration-300"
              style={{ top: rect.top - PADDING, left: rect.left - PADDING, width: rect.width + PADDING * 2, height: rect.height + PADDING * 2 }}
            />
          </>
        ) : (
          <div className="fixed inset-0 bg-black/65" />
        )}

        <motion.div
          key={tour.stepIndex}
          initial={{ opacity: 0, y: isCentered ? 12 : placement === "bottom" ? -8 : 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className={
            isCentered
              ? "fixed inset-0 flex items-center justify-center p-4"
              : "fixed w-[320px]"
          }
          style={isCentered ? undefined : tooltipStyle}
        >
          <div className={`panel-raised bg-surface p-6 shadow-2xl ${isCentered ? "w-full max-w-sm text-center" : "w-full"}`}>
            <div className="mb-3 flex items-center justify-between">
              <p className="eyebrow flex items-center gap-1.5 text-xs text-cobalt">
                <Sparkles size={13} />
                {tour.stepIndex + 1} / {tour.totalSteps}
              </p>
              <button onClick={tour.skip} className="text-muted hover:text-foreground" aria-label="Skip tour">
                <X size={16} />
              </button>
            </div>
            <h3 className="font-display text-xl">{tour.step.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{tour.step.body}</p>

            <div className={`mt-6 flex items-center gap-3 ${isCentered ? "justify-center" : "justify-between"}`}>
              {!isCentered && !tour.isFirst && (
                <button onClick={tour.prev} className="text-sm text-muted hover:text-foreground">
                  Back
                </button>
              )}
              {!isCentered && tour.isFirst && <span />}
              <button
                onClick={tour.next}
                className="flex items-center gap-1.5 bg-cobalt px-5 py-2.5 text-sm font-medium text-white hover:bg-cobalt-light transition-colors"
              >
                {tour.isLast ? "Explore now" : tour.isFirst && tour.step.id === "welcome" ? "Start tour" : "Next"}
                {!tour.isLast && <ArrowRight size={14} />}
              </button>
            </div>
            {tour.step.id === "done" && (
              <a
                href="/demo"
                className="mt-3 block text-center text-sm text-cobalt underline underline-offset-4"
              >
                Try the guided demo instead
              </a>
            )}
            {isCentered && !tour.isLast && (
              <button onClick={tour.skip} className="mt-3 block w-full text-center text-xs text-muted hover:text-foreground">
                Skip tour
              </button>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body
  );
}
