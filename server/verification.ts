import { runVerification } from "../services/verification.js";
import type { VerificationInput, VerificationResponse } from "../services/types.js";

export interface ModuleFindings {
  score: number;
  maxScore: number;
  findings: string[];
  isNotRequired?: boolean;
  details?: Record<string, unknown>;
}

export interface VerificationResult {
  metadata: ModuleFindings;
  vision: ModuleFindings;
  weather: ModuleFindings;
  evidence: ModuleFindings;
  totalScore: number;
  statusBand: "FALSE" | "AVERAGE" | "TRUSTABLE";
  summary: string;
}

const clampScore = (value: number) => Math.min(100, Math.max(0, Math.round(value)));

const toModuleFindings = (
  source: { findings: string[]; details?: unknown },
  score: number,
  isNotRequired?: boolean
): ModuleFindings => ({
  score: clampScore(score),
  maxScore: 100,
  findings: source.findings,
  isNotRequired,
  details: {
    ...((source.details as Record<string, unknown>) ?? {}),
    isNotRequired,
  },
});

export async function runTrustEngine(
  input: VerificationInput
): Promise<VerificationResult> {
  const result: VerificationResponse = await runVerification(input);

  return {
    metadata: toModuleFindings(result.metadata, result.trust.moduleScores.metadata),
    vision: toModuleFindings(result.vision, result.trust.moduleScores.vision),
    weather: toModuleFindings(
      result.weather,
      result.trust.moduleScores.weather,
      result.weather.isApplicable === false
    ),
    evidence: toModuleFindings(result.evidence, result.trust.moduleScores.evidence),
    totalScore: result.trust.totalScore,
    statusBand: result.trust.trustBadge,
    summary: result.aiSummary,
  };
}
