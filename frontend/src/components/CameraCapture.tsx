"use client";

import { useEffect, useRef, useState } from "react";
import { ImageUp } from "lucide-react";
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
    <div className="relative isolate z-0 h-full w-full overflow-hidden bg-black">
      <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 h-full w-full object-cover" />
      {!cameraReady && !cameraError && (
        <div className="absolute inset-0 flex items-center justify-center text-center px-6 text-sm text-white/70">
          {t.scanApp.startingCamera}
        </div>
      )}
      {cameraError && (
        <div className="absolute inset-0 flex items-center justify-center text-center px-6 text-sm text-white/70">
          {cameraError}
        </div>
      )}

      {/* Viewfinder corner brackets */}
      <div className="pointer-events-none absolute inset-6 sm:inset-10">
        <span className="absolute top-0 left-0 h-7 w-7 border-t-2 border-l-2 border-saffron" />
        <span className="absolute top-0 right-0 h-7 w-7 border-t-2 border-r-2 border-saffron" />
        <span className="absolute bottom-0 left-0 h-7 w-7 border-b-2 border-l-2 border-saffron" />
        <span className="absolute bottom-0 right-0 h-7 w-7 border-b-2 border-r-2 border-saffron" />
      </div>

      <div className="absolute inset-x-0 bottom-6 flex items-center justify-center gap-8 sm:bottom-10">
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled}
          aria-label={t.scanApp.uploadInstead}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md disabled:opacity-40"
        >
          <ImageUp size={20} />
        </button>

        <button
          onClick={captureFromVideo}
          disabled={disabled || !cameraReady}
          className="relative h-[72px] w-[72px] rounded-full bg-white disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 transition-transform"
          aria-label={t.scanApp.captureLabel}
        >
          <span className="absolute inset-1 rounded-full border-4 border-black/85" />
          {cameraReady && !disabled && (
            <span className="pulse-ring absolute inset-0 rounded-full border-2 border-cobalt" />
          )}
        </button>

        <span className="h-12 w-12" aria-hidden />
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}
