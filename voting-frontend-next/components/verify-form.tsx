"use client";

import React, { useRef, useState, useEffect } from "react";
import Webcam from "react-webcam";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE || "http://127.0.0.1:8000";

export function 
VerifyForm() {
  const webcamRef = useRef<Webcam | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const [isRunning, setIsRunning] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  const [lastStatus, setLastStatus] = useState<{
    verdict: "idle" | "success" | "fail" | "spoof";
    message: string;
    similarity?: number | null;
    liveness?: number | null;
  }>({
    verdict: "idle",
    message: "Live camera ready. Start verification when voter is in frame.",
    similarity: null,
    liveness: null,
  });

  const router = useRouter();

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  // Capture one frame and send to backend
  const sendFrameToBackend = async () => {
    if (!webcamRef.current) return;

    const screenshot = webcamRef.current.getScreenshot();
    if (!screenshot) return; // skip if frame not ready

    setPreview(screenshot);

    try {
      const blob = await (await fetch(screenshot)).blob();
      const file = new File([blob], "frame.jpg", { type: "image/jpeg" });

      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch(`${API_BASE}/verify`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      console.log("Live verify:", data);

      const live =
        typeof data.liveness_score === "number"
          ? data.liveness_score
          : null;
      const similarity =
        typeof data.similarity === "number" ? data.similarity : null;

      // Spoof / low liveness
      if (live !== null && live < 0.3) {
        setLastStatus({
          verdict: "spoof",
          message: `Possible spoof detected. Liveness ${live.toFixed(
            3
          )} below allowed limit.`,
          similarity,
          liveness: live,
        });
        // just status, no redirect, scanner keeps running
        return;
      }

      // Verified → stop scanning and redirect
        if (data.verified) {
          setLastStatus({
            verdict: "success",
            message: `Voter verified. Similarity ${
              similarity?.toFixed(3) ?? "N/A"
            }. Redirecting to voting interface…`,
            similarity,
            liveness: live,
          });

          toast.success("Identity verified. Opening secure voting screen…");

          if (intervalRef.current) clearInterval(intervalRef.current);
          setIsRunning(false);

          // Redirect to the voting page with a verified flag so the voting UI is shown
          setTimeout(() => {
            router.push("/vote?verified=1");
          }, 1200);

          return;
        }

      // Not verified (but live) – keep scanning
      setLastStatus({
        verdict: "fail",
        message:
          data.message ||
          `Face not verified yet. Similarity ${
            similarity?.toFixed(3) ?? "N/A"
          }.`,
        similarity,
        liveness: live,
      });
    } catch (err) {
      console.error(err);
      setLastStatus({
        verdict: "fail",
        message: "Backend error during verification.",
        similarity: null,
        liveness: null,
      });
    }
  };

  const startLiveVerification = () => {
    if (isRunning) return;
    setIsRunning(true);
    setLastStatus((s) => ({
      ...s,
      verdict: "idle",
      message:
        "Scanning live face stream for liveness and identity match…",
    }));

    // Send frame every 800ms
    intervalRef.current = setInterval(() => {
      void sendFrameToBackend();
    }, 800);
  };

  const stopLiveVerification = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setIsRunning(false);
    setLastStatus((s) => ({
      ...s,
      verdict: "idle",
      message: "Live verification paused.",
    }));
  };

  const tone =
    lastStatus.verdict === "success"
      ? "success"
      : lastStatus.verdict === "fail"
      ? "error"
      : lastStatus.verdict === "spoof"
      ? "warning"
      : "info";

  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] items-stretch w-full max-w-6xl">
      {/* LEFT: Live camera + controls */}
      <Card className="glass-card overflow-hidden flex flex-col">
        <CardHeader className="flex items-center justify-between gap-3">
          <div>
            <CardTitle>Face Verification Gateway</CardTitle>
            <CardDescription>
              Live AI checks the voter&apos;s face stream for liveness and
              identity before entering the secure voting flow.
            </CardDescription>
          </div>
          <Badge>Polling station</Badge>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col gap-4">
          <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-950/90 aspect-video">
            <Webcam
              ref={webcamRef}
              audio={false}
              screenshotFormat="image/jpeg"
              className="w-full h-full object-cover"
              videoConstraints={{
                width: 1280,
                height: 720,
                facingMode: "user",
              }}
            />
            <div className="absolute left-4 top-4 rounded-full bg-black/50 px-3 py-1 text-[11px] text-slate-100 flex items-center gap-1">
              <span
                className={`inline-flex h-2 w-2 rounded-full ${
                  isRunning ? "bg-emerald-400 animate-pulse" : "bg-slate-400"
                }`}
              />
              {isRunning ? "Live verification running" : "Camera idle"}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-[11px] md:text-xs text-slate-500 max-w-md">
              Position the voter at a comfortable distance, ensure good
              lighting, and start live verification. The system will
              automatically redirect to the voting screen once identity is
              confirmed.
            </div>
            <div className="flex gap-2">
              <Button
                variant={isRunning ? "outline" : "default"}
                onClick={isRunning ? stopLiveVerification : startLiveVerification}
                className="px-4 py-2 rounded-xl text-sm md:text-base"
              >
                {isRunning ? "Stop Verification" : "Start Live Verification"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* RIGHT: Status + last preview (optional) */}
      <div className="space-y-4">
        <Card className="glass-card">
          <CardHeader>
            <CardTitle>Verification status</CardTitle>
            <CardDescription>
              Signals from the liveness and identity engine based on the
              live video stream.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Alert
              tone={tone as any}
              title={lastStatus.message}
              description={
                lastStatus.similarity !== null ||
                lastStatus.liveness !== null
                  ? `Similarity: ${
                      lastStatus.similarity !== null
                        ? lastStatus.similarity.toFixed(3)
                        : "N/A"
                    } · Liveness: ${
                      lastStatus.liveness !== null
                        ? lastStatus.liveness.toFixed(3)
                        : "N/A"
                    }`
                  : undefined
              }
            />

            <div className="mt-3">
              <div className="text-xs font-medium text-slate-600 mb-1.5">
                Last analysed frame
              </div>
              <div className="aspect-video rounded-2xl border border-slate-200 bg-slate-100 flex items-center justify-center overflow-hidden">
                {preview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={preview}
                    alt="Last analysed frame"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-[11px] text-slate-400">
                    No frame analysed yet.
                  </span>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="space-y-2">
            <div className="text-xs md:text-sm text-slate-600">
              After a successful match, the voter is automatically forwarded
              to the secure blockchain-backed voting interface.
            </div>
            <div className="text-[11px] text-slate-400">
              Only numerical embeddings and minimal logs should be handled
              by the backend. Raw video is processed in-memory and not
              stored.
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
export default VerifyForm;
