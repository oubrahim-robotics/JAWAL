"use client";
import "pannellum/build/pannellum.css";
import { Maximize2, Move3D } from "lucide-react";
import { useEffect, useRef } from "react";

export default function PanoramaViewer({ src, title, compact = false }: { src: string; title: string; compact?: boolean }) {
  const container = useRef<HTMLDivElement>(null);
  const viewer = useRef<Pannellum.Viewer | null>(null);
  useEffect(() => {
    if (!container.current) return;
    let cancelled = false;
    import("pannellum/build/pannellum.js").then(() => {
      if (cancelled || !container.current) return;
      viewer.current = window.pannellum.viewer(container.current, { type:"equirectangular", panorama:src, autoLoad:true, autoRotate:-2, autoRotateInactivityDelay:4500, compass:true, showControls:true, showFullscreenCtrl:true, mouseZoom:true, hfov:105, minHfov:45, maxHfov:120, title, strings:{ loadingLabel:"Opening the 360° space…" } });
    });
    return () => { cancelled = true; viewer.current?.destroy(); viewer.current = null; };
  }, [src, title]);
  return <section className="w-full"><div className="mb-3 flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-[.18em] text-cobalt">Immersive preview</p><h2 className="font-display text-2xl">Explore this stay in 360°</h2></div><span className="hidden text-xs text-muted sm:block">Drag · zoom · fullscreen</span></div><div className={`relative w-full overflow-hidden bg-[#111] shadow-[0_22px_70px_rgba(15,23,42,.18)] ${compact ? "h-64" : "h-[420px] lg:h-[560px]"}`}><div ref={container} className="h-full w-full" aria-label={`Spherical 360 degree view of ${title}`}/><div className="pointer-events-none absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-black/65 px-4 py-2 text-xs font-medium text-white backdrop-blur-md"><Move3D size={16}/>Drag in every direction · scroll to zoom</div><div className="pointer-events-none absolute right-4 top-4 flex items-center gap-2 rounded-full bg-black/65 px-3 py-2 text-xs text-white backdrop-blur-md"><Maximize2 size={14}/>True 360°</div></div></section>;
}
