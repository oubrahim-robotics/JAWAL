"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "./LocaleProvider";

interface CameraCaptureProps {
  onCapture: (blob: Blob, previewUrl: string) => void;
  disabled?: boolean;
}

export default function CameraCapture({ onCapture, disabled }: CameraCaptureProps) {
  const { dict: t } = useLocale();
  const cameraUnavailable = t.scanApp.cameraUnavailable;
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraReady, setCameraReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setCameraReady(true);
        }
      } catch {
        setCameraError(cameraUnavailable);
      }
    }

    startCamera();

    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [cameraUnavailable]);

  function captureFromVideo() {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (blob) onCapture(blob, canvas.toDataURL("image/jpeg", 0.9));
      },
      "image/jpeg",
      0.9
    );
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onCapture(file, reader.result as string);
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  return (
    <div className="grid w-full gap-6 xl:grid-cols-[minmax(0,1fr)_180px] items-center">
      <div className="relative w-full aspect-[4/3] min-h-[420px] max-h-[680px] overflow-hidden bg-foreground border border-border-strong">
        <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
        {!cameraReady && !cameraError && (
          <div className="absolute inset-0 flex items-center justify-center text-muted text-sm">
            {t.scanApp.startingCamera}
          </div>
        )}
        {cameraError && (
          <div className="absolute inset-0 flex items-center justify-center text-center px-6 text-muted text-sm">
            {cameraError}
          </div>
        )}

        {/* Viewfinder corner brackets */}
        <div className="pointer-events-none absolute inset-7">
          <span className="absolute top-0 left-0 h-6 w-6 border-t-2 border-l-2 border-saffron" />
          <span className="absolute top-0 right-0 h-6 w-6 border-t-2 border-r-2 border-saffron" />
          <span className="absolute bottom-0 left-0 h-6 w-6 border-b-2 border-l-2 border-saffron" />
          <span className="absolute bottom-0 right-0 h-6 w-6 border-b-2 border-r-2 border-saffron" />
        </div>
      </div>

      <div className="flex flex-col items-center gap-5">
        <button
          onClick={captureFromVideo}
          disabled={disabled || !cameraReady}
          className="relative h-16 w-16 rounded-full bg-foreground disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 transition-transform"
          aria-label={t.scanApp.captureLabel}
        >
          <span className="absolute inset-0 rounded-full border-4 border-surface" />
          {cameraReady && !disabled && (
            <span className="pulse-ring absolute inset-0 rounded-full border-2 border-cobalt" />
          )}
        </button>
      <button
        onClick={() => fileInputRef.current?.click()}
        disabled={disabled}
        className="text-sm text-cobalt underline underline-offset-4 disabled:opacity-40"
      >
        {t.scanApp.uploadInstead}
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleFileChange}
      />
      </div>
    </div>
  );
}
