//imports funtion to inspect file's technical metadata, analyze visual content, assess weather conditions, evaluate evidence, calculate trustworthiness, and generate a summary based on the analysis.
import { analyzeMetadata } from "./metadata.js";
import { analyzeVision } from "./vision.js";
import { analyzeWeather } from "./weather.js";
import { analyzeEvidence } from "./evidence.js";
import { calculateTrust } from "./trust.js";
import { generateSummary } from "./summary.js";

//importing type definitions for input and output
import {
  VerificationInput, VerificationResponse,
} from "./types.js";

//defining the runVerification function that takes a VerificationInput and returns a Promise of VerificationResponse
export async function runVerification(
  input: VerificationInput
): Promise<VerificationResponse> {
  if (!input.mediaUrl && !input.mediaBytes) {
    //throwing an error if neither mediaUrl nor mediaBytes is provided in the input
    throw new Error("Either mediaUrl or mediaBytes must be provided for verification.");
  }
//runs the verification process by analyzing metadata, vision, weather, and evidence in parallel using Promise.all. It then calculates the trustworthiness of the media and generates a summary based on the analysis.
  const [metadata, vision] = await Promise.all([
    analyzeMetadata(input.mediaUrl ?? null, input.mediaType, input.mediaBytes, input.mediaFilename),
    analyzeVision(
      input.mediaUrl ?? null,
      input.mediaType,
      input.claimEvent,
      input.claimLocation,
      input.mediaBytes,
      input.mediaFilename
    ),
  ]);

  const [weather, evidence] = await Promise.all([
    analyzeWeather(input.claimLocation, input.claimDate, vision),
    analyzeEvidence(input.claimEvent, input.claimLocation, input.claimDate),
  ]);

  const trust = calculateTrust(metadata, vision, weather, evidence);
  const aiSummary = await generateSummary(trust, metadata, vision, weather, evidence);

  //returns one object bundling all the results together.
  return {
    metadata,
    vision,
    weather,
    evidence,
    trust,
    aiSummary,
  };
}
