import { runVerification } from "../services/verification.js";
import type { VerificationInput, VerificationResponse } from "../services/types.js";
import type { VerificationReport, StatusBand, ModuleReport, Source, AnalysisItem } from "../client/src/mock/types.js";

export interface ExtendedVerificationInput {
  mediaUrl?: string;
  mediaDataUrl?: string;
  mediaType: "image" | "video";
  mediaFilename?: string;
  claimEvent?: string;
  claimLocation?: string;
  claimDate?: string;
}

const parseDataUrl = (dataUrl: string): { mimeType: string; bytes: Uint8Array } | null => {
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) return null;
  const mimeType = match[1];
  const buffer = Buffer.from(match[2], "base64");
  return { mimeType, bytes: new Uint8Array(buffer) };
};

export async function runTrustEngine(
  input: ExtendedVerificationInput
): Promise<VerificationReport> {
  let mediaBytes: Uint8Array | undefined = undefined;
  let mediaUrl: string | undefined = input.mediaUrl;

  if (input.mediaDataUrl) {
    if (input.mediaDataUrl.startsWith("data:")) {
      const parsed = parseDataUrl(input.mediaDataUrl);
      if (parsed) {
        mediaBytes = parsed.bytes;
      }
    } else if (/^https?:\/\//i.test(input.mediaDataUrl)) {
      mediaUrl = input.mediaDataUrl;
    }
  }

  const claimDate = input.claimDate ? new Date(input.claimDate) : undefined;
  const validClaimDate = claimDate && !isNaN(claimDate.getTime()) ? claimDate : undefined;

  const verificationInput: VerificationInput = {
    mediaUrl,
    mediaType: input.mediaType,
    mediaBytes,
    mediaFilename: input.mediaFilename,
    claimEvent: input.claimEvent,
    claimLocation: input.claimLocation,
    claimDate: validClaimDate,
  };

  const result: VerificationResponse = await runVerification(verificationInput);

  const now = new Date();
  const reportId = Date.now();
  const shareToken = Math.random().toString(36).slice(2, 12);

  // 1. Metadata Module
  const metadataItems: AnalysisItem[] = [];
  if (result.metadata.mimeType) {
    metadataItems.push({
      label: "MIME & Format",
      value: `${result.metadata.mimeType}${result.metadata.fileFormat ? ` (${result.metadata.fileFormat})` : ""}`,
      tone: result.metadata.issues.includes("media type mismatch") ? "bad" : "good",
    });
  }
  metadataItems.push({
    label: "EXIF Data",
    value: result.metadata.hasExif ? "Present and valid" : "Stripped / Unavailable",
    tone: result.metadata.hasExif ? "good" : "warn",
  });
  if (result.metadata.exifDate) {
    metadataItems.push({
      label: "Capture Timestamp",
      value: result.metadata.exifDate,
      tone: "good",
    });
  }
  if (result.metadata.camera) {
    metadataItems.push({
      label: "Camera Device",
      value: result.metadata.camera,
      tone: "good",
    });
  }
  if (result.metadata.resolution) {
    metadataItems.push({
      label: "Resolution",
      value: result.metadata.resolution,
      tone: "good",
    });
  }
  if (result.metadata.gpsCoordinates) {
    metadataItems.push({
      label: "GPS Location",
      value: `${result.metadata.gpsCoordinates.latitude.toFixed(4)}, ${result.metadata.gpsCoordinates.longitude.toFixed(4)}`,
      tone: "good",
    });
  }

  const metadataModule: ModuleReport = {
    score: Math.round(result.trust.moduleScores.metadata),
    max: 15,
    summary: result.metadata.findings.slice(0, 2).join(". ") || "Metadata analyzed.",
    items: metadataItems.length > 0 ? metadataItems : [{ label: "Metadata Status", value: "Analyzed", tone: "neutral" }],
    redFlags: result.metadata.issues.length > 0 ? result.metadata.issues : undefined,
  };

  // 2. Vision Module
  const visionItems: AnalysisItem[] = [
    {
      label: "Scene Type",
      value: result.vision.detectedScene || "Scene assessed",
      tone: "good",
    },
  ];
  if (result.vision.detectedObjects.length > 0) {
    visionItems.push({
      label: "Objects Detected",
      value: result.vision.detectedObjects.slice(0, 5).join(", "),
      tone: "good",
    });
  }
  if (result.vision.estimatedTimeOfDay) {
    visionItems.push({
      label: "Estimated Time",
      value: result.vision.estimatedTimeOfDay,
      tone: "neutral",
    });
  }
  if (result.vision.claimConsistency !== "inconclusive") {
    visionItems.push({
      label: "Claim Consistency",
      value: result.vision.claimConsistency.toUpperCase(),
      tone: result.vision.claimConsistency === "consistent" ? "good" : "bad",
    });
  }

  const visionModule: ModuleReport = {
    score: Math.round(result.trust.moduleScores.vision),
    max: 25,
    summary: result.vision.explanation || "Vision analysis completed.",
    items: visionItems,
  };

  // 3. Weather Module
  const weatherItems: AnalysisItem[] = [];
  if (!result.weather.isApplicable) {
    weatherItems.push({
      label: "Weather Status",
      value: "Bypassed (Indoor Scene)",
      tone: "neutral",
    });
  } else {
    weatherItems.push({
      label: "Resolved Location",
      value: result.weather.resolvedLocation || result.weather.claimLocation || "Not provided",
      tone: result.weather.resolvedLocation ? "good" : "warn",
    });
    if (result.weather.actualWeather) {
      weatherItems.push({
        label: "Historical Weather",
        value: result.weather.actualWeather,
        tone: "good",
      });
    }
    if (result.weather.visualWeather) {
      weatherItems.push({
        label: "Visual Cues",
        value: result.weather.visualWeather,
        tone: "neutral",
      });
    }
  }

  const weatherModule: ModuleReport = {
    score: Math.round(result.trust.moduleScores.weather),
    max: 25,
    summary: result.weather.explanation || "Weather verification completed.",
    items: weatherItems,
  };

  // 4. Evidence Module
  const evidenceItems: AnalysisItem[] = [
    {
      label: "News Coverage",
      value: `${result.evidence.totalArticles} articles found`,
      tone: result.evidence.totalArticles > 0 ? "good" : "warn",
    },
    {
      label: "Verdict",
      value: result.evidence.verdict,
      tone: result.evidence.verdict === "Supported" ? "good" : result.evidence.verdict === "Conflicting" ? "bad" : "neutral",
    },
  ];
  if (result.evidence.matchedTrustedSources.length > 0) {
    evidenceItems.push({
      label: "Trusted Sources",
      value: result.evidence.matchedTrustedSources.join(", "),
      tone: "good",
    });
  }

  const evidenceModule: ModuleReport = {
    score: Math.round(result.trust.moduleScores.evidence),
    max: 35,
    summary: result.evidence.explanation || "Evidence corroboration completed.",
    items: evidenceItems,
  };

  // Sources mapping
  const sources: Source[] = [];
  result.evidence.supportingSources.forEach((src, idx) => {
    let domain = "news.google.com";
    try {
      if (src.url) domain = new URL(src.url).hostname;
    } catch {}
    sources.push({
      id: `sup-${idx}`,
      name: src.provider,
      domain,
      headline: src.title,
      publishedAt: src.publishedAt || now.toISOString(),
      label: "Supporting",
      snippet: `Reporting from ${src.provider} supports details of the claim.`,
      url: src.url || "#",
    });
  });

  result.evidence.conflictingSources.forEach((src, idx) => {
    let domain = "news.google.com";
    try {
      if (src.url) domain = new URL(src.url).hostname;
    } catch {}
    sources.push({
      id: `con-${idx}`,
      name: src.provider,
      domain,
      headline: src.title,
      publishedAt: src.publishedAt || now.toISOString(),
      label: "Contradicting",
      snippet: `Reporting from ${src.provider} conflicts with aspects of the claim.`,
      url: src.url || "#",
    });
  });

  return {
    id: reportId,
    shareToken,
    media: {
      url: input.mediaDataUrl || input.mediaUrl || "",
      kind: input.mediaType,
      fileName: input.mediaFilename,
    },
    claim: {
      event: input.claimEvent || "Unspecified event claim",
      location: input.claimLocation,
      date: input.claimDate,
    },
    totalScore: result.trust.totalScore,
    statusBand: result.trust.trustBadge,
    summary: result.aiSummary,
    modules: {
      metadata: metadataModule,
      vision: visionModule,
      weather: weatherModule,
      evidence: evidenceModule,
    },
    sources,
    timeline: [
      { at: new Date(now.getTime() - 4000).toISOString(), label: "Media uploaded", detail: "File and claim details submitted" },
      { at: new Date(now.getTime() - 3000).toISOString(), label: "Metadata & Vision analysis", detail: "Exif inspection and Gemini analysis finished" },
      { at: new Date(now.getTime() - 1500).toISOString(), label: "Weather & Evidence checks", detail: "Geocoding and news search complete" },
      { at: now.toISOString(), label: "Trust report calculated", detail: "Weighted trust score and AI summary finalized" },
    ],
    limitations: [
      { title: "Scope of analysis", detail: "This analysis relies on digital metadata, AI scene recognition, weather records, and public news sources." },
      { title: "Provenance limits", detail: "Re-encoded or forwarded files may lose original camera EXIF headers." },
      { title: "Dynamic evidence", detail: "Verification scores reflect current available news and weather records." },
    ],
    createdAt: now.toISOString(),
  };
}

