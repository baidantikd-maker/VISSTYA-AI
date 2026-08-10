//importing real work function
import { runVerification } from "../services/verification.js";
//importing type definitions for input and output
import type { VerificationInput, VerificationResponse } from "../services/types.js";

//defining the verifyMedia function that takes a VerificationInput and returns a Promise of VerificationResponse
export async function verifyMedia(
  input: VerificationInput
): Promise<VerificationResponse> {
  if (!input.mediaType) {
    //throwing an error if mediaType is not provided in the input
    throw new Error("mediaType is required for verification");
  }
//throwing an error if neither mediaUrl nor mediaBytes is provided in the input
  if (!input.mediaUrl && !input.mediaBytes) {
    throw new Error("Either mediaUrl or mediaBytes must be provided for verification");
  }

  return runVerification(input);
}

