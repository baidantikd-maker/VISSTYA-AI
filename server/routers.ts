import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { runTrustEngine } from "./verification";

export const appRouter = router({
  system: systemRouter,
  verification: router({
    /**
     * Start a verification analysis statelessly
     * Runs Metadata, Vision, Weather, and Evidence analysis, returning a complete VerificationReport.
     */
    analyze: publicProcedure
      .input(
        z.object({
          mediaUrl: z.string().optional(),
          mediaDataUrl: z.string().optional(),
          mediaType: z.enum(["image", "video"]),
          mediaFilename: z.string().optional(),
          claimEvent: z.string().optional(),
          claimLocation: z.string().optional(),
          claimDate: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        try {
          const report = await runTrustEngine({
            mediaUrl: input.mediaUrl,
            mediaDataUrl: input.mediaDataUrl,
            mediaType: input.mediaType,
            mediaFilename: input.mediaFilename,
            claimEvent: input.claimEvent,
            claimLocation: input.claimLocation,
            claimDate: input.claimDate,
          });

          return report;
        } catch (error) {
          console.error("Verification error:", error);
          throw new Error("Verification failed: " + (error instanceof Error ? error.message : "Unknown error"));
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;

