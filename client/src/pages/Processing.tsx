import { AppShell } from "@/components/AppShell";
import { MediaPreview } from "@/components/MediaPreview";
import { VerificationProgress } from "@/components/VerificationProgress";
import { useTheme } from "@/contexts/ThemeContext";
import { cn } from "@/lib/utils";
import { trpc } from "@/lib/trpc";
//import { mockStore } from "@/mock/store";
import { PROCESSING_STEPS } from "@/mock/engine";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { clearPendingInput, getPendingInput } from "./Verify";
import { AlertCircle, RefreshCw } from "lucide-react";

const STEP_MS = 1200;

export default function Processing() {
  const [, setLocation] = useLocation();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [input] = useState(() => getPendingInput());
  const [stepIndex, setStepIndex] = useState(0);
  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const analyzeMutation = trpc.verification.analyze.useMutation();
  const hasTriggeredRef = useRef(false);

  useEffect(() => {
    if (!input) {
      setLocation("/verify", { replace: true });
      return;
    }

    if (hasTriggeredRef.current) return;
    hasTriggeredRef.current = true;

    // Step timer animation
    const stepInterval = setInterval(() => {
      setStepIndex((i) => {
        if (i < PROCESSING_STEPS.length - 1) return i + 1;
        return i;
      });
    }, STEP_MS);

    // Call real verification API
    analyzeMutation.mutate(
      {
        mediaDataUrl: input.media.url,
        mediaType: input.media.kind,
        mediaFilename: input.media.fileName,
        claimEvent: input.claim.event,
        claimLocation: input.claim.location,
        claimDate: input.claim.date,
      },
      {
        onSuccess: (report) => {
          clearInterval(stepInterval);
          setStepIndex(PROCESSING_STEPS.length);
          setGenerating(true);
          setTimeout(() => {
            clearPendingInput();
            sessionStorage.setItem(`visstya.report.${report.id}`,JSON.stringify(report));
            setLocation(`/report/${report.id}`, { replace: true });
          }, 500);
        },
        onError: (err) => {
          clearInterval(stepInterval);
          console.error("Verification failed:", err);
          setErrorMsg(err.message || "An error occurred during verification.");
        },
      }
    );

    return () => clearInterval(stepInterval);
  }, [input, setLocation]);

  if (!input) return null;

  const retry = () => {
    setErrorMsg(null);
    hasTriggeredRef.current = false;
    setStepIndex(0);
    setGenerating(false);
    window.location.reload();
  };

  const done = stepIndex;

  return (
    <AppShell>
      <div className="container max-w-3xl py-10 md:py-16">
        <div className="fade-in text-center">
          <p className={cn("section-label", isDark && "eyebrow-glow")}>
            Analysis in progress
          </p>
          <h1
            className={cn(
              "mt-3 text-balance",
              isDark
                ? "section-title-glow text-4xl md:text-5xl"
                : "text-3xl md:text-4xl"
            )}
          >
            Building your evidence report
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-[hsl(var(--muted))]">
            Analyzing multiple evidence signals — metadata, vision, weather and
            dated sources.
          </p>
        </div>

        {errorMsg ? (
          <div className="mt-8 rounded-lg border border-red-500/30 bg-red-500/10 p-6 text-center text-red-500">
            <AlertCircle className="mx-auto size-8" />
            <h3 className="mt-2 text-lg font-semibold">Verification Failed</h3>
            <p className="mt-1 text-sm text-[hsl(var(--muted))]">{errorMsg}</p>
            <button
              type="button"
              onClick={retry}
              className="mt-4 inline-flex items-center gap-2 rounded-md bg-[hsl(var(--primary))] px-4 py-2 text-sm font-medium text-[hsl(var(--primary-foreground))]"
            >
              <RefreshCw className="size-4" />
              Retry Verification
            </button>
          </div>
        ) : (
          <div className="mt-10 grid gap-8 md:grid-cols-[0.9fr_1.1fr]">
            {/* Media + claim */}
            <div className="order-2 md:order-1">
              <MediaPreview media={input.media} size="sm" className="md:aspect-[4/3]" />
              <div className="card-glow mt-3 rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4 dark:border dark:border-white/60 dark:bg-transparent dark:shadow-[0_0_4px_rgba(255,255,255,0.2),0_0_10px_rgba(255,255,255,0.08)]">
                <p
                  className={cn(
                    "text-xs",
                    isDark
                      ? "font-semibold uppercase tracking-wide text-[hsl(261_88%_60%)]"
                      : "text-[hsl(var(--muted))]"
                  )}
                >
                  Claim under analysis
                </p>
                <p className="mt-1 text-sm font-medium leading-snug text-[hsl(var(--foreground))]">
                  {input.claim.event}
                </p>
                <p className="mt-1 text-xs text-[hsl(var(--muted))]">
                  {[input.claim.location, input.claim.date].filter(Boolean).join(" · ") || "No context provided"}
                </p>
              </div>
            </div>

            {/* Checklist */}
            <div className="order-1 md:order-2">
              <VerificationProgress doneSteps={done} generating={generating} />
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}

