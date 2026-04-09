import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  Camera, CameraOff, RefreshCw, CheckCircle2, AlertCircle,
  Scan, Loader2, CircleDot, ZoomIn
} from 'lucide-react';

interface BiometricCaptureProps {
  onCapture: (imageDataUrl: string, blob: Blob) => void;
  onClear: () => void;
  captured: boolean;
  capturedImage?: string;
}

export const BiometricCapture: React.FC<BiometricCaptureProps> = ({
  onCapture,
  onClear,
  captured,
  capturedImage,
}) => {
  const videoRef    = useRef<HTMLVideoElement>(null);
  const canvasRef   = useRef<HTMLCanvasElement>(null);
  const streamRef   = useRef<MediaStream | null>(null);

  const [isStreaming, setIsStreaming]     = useState(false);
  const [hasCamError, setHasCamError]    = useState(false);
  const [isCapturing, setIsCapturing]    = useState(false);
  const [countdown, setCountdown]        = useState<number | null>(null);
  const [faceDetected, setFaceDetected]  = useState(false);

  // Simulated face detection pulse (real implementation would use face-api.js)
  useEffect(() => {
    if (!isStreaming) return;
    const interval = setInterval(() => {
      setFaceDetected(prev => !prev); // simulate detection pulse
    }, 1200);
    return () => clearInterval(interval);
  }, [isStreaming]);

  const startCamera = useCallback(async () => {
    setHasCamError(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setIsStreaming(true);
    } catch (err) {
      console.error('Camera access denied:', err);
      setHasCamError(true);
    }
  }, []);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    setIsStreaming(false);
    setCountdown(null);
    setFaceDetected(false);
  }, []);

  useEffect(() => () => { stopCamera(); }, [stopCamera]);

  const captureWithCountdown = () => {
    setIsCapturing(true);
    let count = 3;
    setCountdown(count);
    const interval = setInterval(() => {
      count -= 1;
      if (count > 0) {
        setCountdown(count);
      } else {
        clearInterval(interval);
        setCountdown(null);
        takeSnapshot();
        setIsCapturing(false);
      }
    }, 1000);
  };

  const takeSnapshot = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video  = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width  = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    // Mirror the image (selfie mode)
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0);

    canvas.toBlob(blob => {
      if (!blob) return;
      const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
      onCapture(dataUrl, blob);
      stopCamera();
    }, 'image/jpeg', 0.92);
  };

  // ── Captured State ──────────────────────────────────────────────────────────
  if (captured && capturedImage) {
    return (
      <div className="relative rounded-2xl overflow-hidden border-2 border-green-400 bg-green-50">
        <img
          src={capturedImage}
          alt="Biometric capture"
          className="w-full object-cover"
          style={{ maxHeight: 260 }}
        />
        <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-green-600 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow">
          <CheckCircle2 size={13} /> Face Captured
        </div>
        <button
          onClick={onClear}
          className="absolute top-3 right-3 flex items-center gap-1.5 bg-white text-red-600 border border-red-200 text-xs font-bold px-3 py-1.5 rounded-full shadow hover:bg-red-50 transition"
        >
          <RefreshCw size={13} /> Retake
        </button>
        <canvas ref={canvasRef} className="hidden" />
      </div>
    );
  }

  // ── Camera Not Started ───────────────────────────────────────────────────────
  if (!isStreaming) {
    return (
      <div>
        <div className="flex flex-col items-center justify-center gap-4 border-2 border-dashed border-slate-200 rounded-2xl p-8 bg-slate-50">
          <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center">
            <Camera size={32} className="text-indigo-600" />
          </div>
          {hasCamError ? (
            <>
              <div className="text-center">
                <p className="font-bold text-red-700 text-sm">Camera Access Denied</p>
                <p className="text-xs text-red-500 mt-1">Please enable camera permissions in your browser settings and try again.</p>
              </div>
              <button
                onClick={startCamera}
                className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white font-bold text-sm rounded-xl hover:bg-slate-800 transition"
              >
                <RefreshCw size={15} /> Retry Camera
              </button>
            </>
          ) : (
            <>
              <div className="text-center">
                <p className="font-bold text-slate-800 text-sm">Live Face Capture Required</p>
                <p className="text-xs text-slate-500 mt-1">
                  Position your face in the frame and click Capture.<br />
                  Ensure good lighting and remove glasses if possible.
                </p>
              </div>
              <button
                onClick={startCamera}
                className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl transition shadow-md"
              >
                <Camera size={16} /> Open Camera
              </button>
            </>
          )}
        </div>
        <canvas ref={canvasRef} className="hidden" />
      </div>
    );
  }

  // ── Live Camera View ─────────────────────────────────────────────────────────
  return (
    <div className="space-y-3">
      <div className="relative rounded-2xl overflow-hidden bg-black border-2 border-indigo-400" style={{ maxHeight: 300 }}>
        {/* Video feed (mirrored) */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full object-cover"
          style={{ transform: 'scaleX(-1)', maxHeight: 300 }}
        />

        {/* Oval face guide overlay */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div
            className={`border-4 rounded-full transition-all duration-700 ${
              faceDetected ? 'border-green-400 shadow-[0_0_20px_rgba(34,197,94,0.5)]' : 'border-white/40'
            }`}
            style={{ width: 160, height: 200 }}
          />
        </div>

        {/* Face detected badge */}
        {faceDetected && (
          <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-green-600/90 text-white text-xs font-bold px-2.5 py-1 rounded-full backdrop-blur-sm">
            <Scan size={12} className="animate-pulse" /> Face Detected
          </div>
        )}

        {/* Countdown overlay */}
        {countdown !== null && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="text-white text-7xl font-black animate-ping-once">{countdown}</div>
          </div>
        )}

        {/* Live badge */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-red-600/90 text-white text-xs font-bold px-2.5 py-1 rounded-full backdrop-blur-sm">
          <CircleDot size={12} className="animate-pulse" /> LIVE
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-3">
        <button
          onClick={captureWithCountdown}
          disabled={isCapturing}
          className="flex-1 flex items-center justify-center gap-2 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold rounded-xl transition shadow-md"
        >
          {isCapturing
            ? <><Loader2 size={16} className="animate-spin" /> Capturing in {countdown}s...</>
            : <><Camera size={16} /> Capture Photo</>}
        </button>
        <button
          onClick={stopCamera}
          className="px-4 py-3 border border-slate-200 text-slate-600 font-semibold rounded-xl hover:bg-slate-50 transition flex items-center gap-2"
        >
          <CameraOff size={16} /> Cancel
        </button>
      </div>

      <p className="text-xs text-center text-slate-400">
        Look directly at the camera. The capture will begin after a 3-second countdown.
      </p>

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};
