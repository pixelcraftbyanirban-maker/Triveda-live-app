"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, HelpCircle, Image as ImageIcon, Info, RefreshCw, Zap } from "lucide-react";
import { PhoneShell } from "@/components/PhoneShell";
import { AppHeader } from "@/components/AppHeader";
import { BottomNav } from "@/components/BottomNav";
import {
  captureVideoFrameAsDataUrl,
  compressImageFileToDataUrl,
} from "@/lib/image-capture";

export default function CaptureReportPage() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const galleryRef = useRef<HTMLInputElement>(null);

  const [cameraStatus, setCameraStatus] = useState<
    "starting" | "ready" | "unavailable"
  >("starting");
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedPreview, setCapturedPreview] = useState<string | null>(null);
  const [flashOn, setFlashOn] = useState(false);
  const [showTips, setShowTips] = useState(false);
  const [capturing, setCapturing] = useState(false);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
  }, []);

  const startCamera = useCallback(async () => {
    stopCamera();
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setCameraStatus("unavailable");
      setCameraError("Camera API not available in this browser.");
      return;
    }

    setCameraStatus("starting");
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1280 },
          height: { ideal: 1600 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setCameraStatus("ready");
    } catch {
      setCameraStatus("unavailable");
      setCameraError(
        "Allow camera access to scan directly, or tap Gallery to select a photo."
      );
    }
  }, [stopCamera]);

  useEffect(() => {
    let active = true;
    const init = async () => {
      if (!active) return;
      await startCamera();
    };
    init();
    return () => {
      active = false;
      stopCamera();
    };
  }, [startCamera, stopCamera]);

  async function toggleFlash() {
    const next = !flashOn;
    setFlashOn(next);
    const track = streamRef.current?.getVideoTracks()[0];
    if (track && typeof track.applyConstraints === "function") {
      try {
        await track.applyConstraints({
          advanced: [{ torch: next } as MediaTrackConstraintSet],
        });
      } catch {
        // Torch not supported on desktop webcams; visual indicator still toggles cleanly
      }
    }
  }

  async function submitImageReport(
    sourceType: "camera" | "gallery",
    fileName: string,
    imageDataUrl: string
  ) {
    setCapturing(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceType,
          fileName,
          imageDataUrl,
          needsReview: true,
        }),
      });
      const json = await res.json();
      if (res.ok && json?.data?.id) {
        stopCamera();
        router.push(`/records/processing/${json.data.id}`);
      } else {
        setCameraError(json?.error?.message || "Failed to process captured image.");
        setCapturedPreview(null);
      }
    } finally {
      setCapturing(false);
    }
  }

  async function handleShutterCapture() {
    if (capturing) return;
    if (cameraStatus === "ready" && videoRef.current) {
      const dataUrl = captureVideoFrameAsDataUrl(videoRef.current);
      if (dataUrl) {
        setCapturedPreview(dataUrl);
        const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
        await submitImageReport("camera", `Report_Scan_${stamp}.jpg`, dataUrl);
        return;
      }
    }
    // If camera is unavailable, prompt user to pick from gallery or retry camera
    setCameraError("Camera feed is not active yet. Enable camera above or choose an image from Gallery.");
    galleryRef.current?.click();
  }

  async function handleGalleryPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setCapturing(true);
    const dataUrl = await compressImageFileToDataUrl(file);
    if (!dataUrl) {
      setCapturing(false);
      setCameraError("Could not read that image file. Please try another JPEG or PNG.");
      return;
    }
    setCapturedPreview(dataUrl);
    await submitImageReport("gallery", file.name, dataUrl);
  }

  return (
    <PhoneShell bottomNav={<BottomNav />}>
      <AppHeader backHref="/records/add" showGreeting={false} />

      <div className="px-4 pb-6">
        <div className="flex items-center justify-between text-[13px] py-1">
          <button
            type="button"
            onClick={() => {
              stopCamera();
              router.push("/records/add");
            }}
            className="text-[#6b7378] font-medium hover:text-[#22282b] cursor-pointer"
          >
            Cancel
          </button>
          <span className="text-[15px] font-semibold text-[#22282b]">
            Capture report
          </span>
          <button
            type="button"
            onClick={toggleFlash}
            className={`font-medium flex items-center gap-1 cursor-pointer ${
              flashOn ? "text-[#0a7779]" : "text-[#6b7378]"
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            {flashOn ? "Flash on" : "Flash off"}
          </button>
        </div>

        <div className="mt-2">
          <h1 className="text-[22px] font-bold text-[#22282b] leading-tight">
            Fit the full report in the frame
          </h1>
          <p className="text-[12px] text-[#6b7378] mt-1">
            Keep the page flat, steady and well lit.
          </p>
        </div>

        {/* Camera viewfinder frame matching Figma 89:5964 */}
        <div
          className={`mt-4 relative rounded-[24px] border-2 border-[#22282b]/75 bg-[#caccc9] p-3 shadow-[0_8px_24px_rgba(20,41,43,0.12)] transition ${
            flashOn ? "ring-4 ring-[#fde68a]/60" : ""
          }`}
        >
          <div className="relative bg-[#f4f4ee] rounded-[18px] min-h-[340px] h-[340px] flex flex-col justify-center overflow-hidden">
            {/* Live Camera Video */}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`absolute inset-0 w-full h-full object-cover ${
                cameraStatus === "ready" && !capturedPreview ? "block" : "hidden"
              }`}
            />

            {/* Captured Snapshot Preview */}
            {capturedPreview ? (
              <img
                src={capturedPreview}
                alt="Captured health report preview"
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : null}

            {/* Scanning beam + corner guides over live video */}
            {cameraStatus === "ready" && !capturedPreview ? (
              <div className="absolute inset-0 pointer-events-none">
                <div className="animate-scan-beam absolute left-3 right-3 top-4 h-0.5 bg-gradient-to-r from-transparent via-[#0a7779]/85 to-transparent" />
                <div className="absolute top-3 left-3 w-5 h-5 border-t-2 border-l-2 border-white/90 rounded-tl-md" />
                <div className="absolute top-3 right-3 w-5 h-5 border-t-2 border-r-2 border-white/90 rounded-tr-md" />
                <div className="absolute bottom-3 left-3 w-5 h-5 border-b-2 border-l-2 border-white/90 rounded-bl-md" />
                <div className="absolute bottom-3 right-3 w-5 h-5 border-b-2 border-r-2 border-white/90 rounded-br-md" />
              </div>
            ) : null}

            {/* Figma document guide overlay when camera is starting/unavailable */}
            {cameraStatus !== "ready" && !capturedPreview ? (
              <div className="px-5 py-8 flex flex-col justify-center h-full">
                <div className="animate-scan-beam absolute left-3 right-3 top-4 h-0.5 bg-gradient-to-r from-transparent via-[#0a7779]/65 to-transparent pointer-events-none" />
                <p className="text-[11px] font-bold tracking-[0.06em] uppercase text-[#6b7378] pb-3 border-b border-[#e3e3e0]">
                  HEALTH REPORT
                </p>

                <div className="mt-4 space-y-4 text-[11px] text-[#6b7378]">
                  {["Parameter", "Test result", "Reference range", "Unit", "Lab note"].map(
                    (label) => (
                      <div key={label} className="flex items-center justify-between gap-4">
                        <span className="shrink-0">{label}</span>
                        <span className="h-2.5 w-[55%] rounded-full bg-[#e3e3e0]" />
                      </div>
                    )
                  )}
                </div>

                {cameraStatus === "unavailable" ? (
                  <button
                    type="button"
                    onClick={startCamera}
                    className="mt-5 mx-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#0a7779] text-[#086567] text-[11px] font-semibold shadow-sm hover:bg-[#e3f3f2] transition cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    Enable camera
                    <RefreshCw className="w-3 h-3" />
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>

        <div className="mt-4 bg-[#efefec] rounded-[12px] px-3.5 py-2.5 flex items-center gap-2 text-[12px] text-[#6b7378]">
          <Info className="w-4 h-4 text-[#0a7779] shrink-0" />
          <span>
            {cameraError
              ? cameraError
              : "Avoid glare, shadows and cut-off edges."}
          </span>
        </div>

        {showTips ? (
          <div className="mt-3 bg-[#e3f3f2] border border-[#0a7779]/25 rounded-[12px] p-3 text-[12px] text-[#086567]">
            Place your printed lab sheet on a contrasting surface, align all
            four corners inside the frame, and keep units &amp; reference ranges legible.
          </div>
        ) : null}

        <input
          ref={galleryRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={handleGalleryPick}
        />

        {/* Shutter bar */}
        <div className="mt-5 flex items-center justify-around">
          <button
            type="button"
            onClick={() => galleryRef.current?.click()}
            className="flex flex-col items-center gap-1 text-[11px] text-[#6b7378] hover:text-[#22282b] min-w-[56px] cursor-pointer"
          >
            <ImageIcon className="w-5 h-5" />
            <span>Gallery</span>
          </button>

          <button
            type="button"
            onClick={handleShutterCapture}
            disabled={capturing}
            aria-label="Capture health report photo"
            className="w-[68px] h-[68px] rounded-full border-[3px] border-[#0a7779] p-1 flex items-center justify-center cursor-pointer active:scale-95 transition disabled:opacity-60"
          >
            <span className="w-full h-full rounded-full bg-[#0a7779] block" />
          </button>

          <button
            type="button"
            onClick={() => setShowTips((s) => !s)}
            className="flex flex-col items-center gap-1 text-[11px] text-[#6b7378] hover:text-[#22282b] min-w-[56px] cursor-pointer"
          >
            <HelpCircle className="w-5 h-5" />
            <span>Tips</span>
          </button>
        </div>
      </div>
    </PhoneShell>
  );
}
