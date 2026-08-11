import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createContext(): TrpcContext {
  return {
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("verification.analyze", () => {
  it("runs verification and produces structured report", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    const report = await caller.verification.analyze({
      mediaDataUrl: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
      mediaType: "image",
      claimEvent: "Flood in town center",
      claimLocation: "London",
      claimDate: "2026-08-10",
    });

    expect(report).toBeDefined();
    expect(report.statusBand).toMatch(/FALSE|AVERAGE|TRUSTABLE/);
    expect(typeof report.totalScore).toBe("number");
    expect(report.modules).toBeDefined();
  });
});

