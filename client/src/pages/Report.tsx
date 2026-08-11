import { AppShell } from "@/components/AppShell";
import { ErrorState } from "@/components/States";
import { TrustReportView } from "@/components/TrustReportView";
import type { VerificationReport } from "@/mock/types";
import { useEffect, useState } from "react";
import { useRoute } from "wouter";

export default function Report() {
  const [, params] = useRoute("/report/:id");
  const reportId = params?.id;

  const [report, setReport] = useState<VerificationReport | undefined>();

  useEffect(() => {
    if (!reportId) return;

    try {
      const raw = sessionStorage.getItem(`visstya.report.${reportId}`);

      if (!raw) {
        setReport(undefined);
        return;
      }

      setReport(JSON.parse(raw) as VerificationReport);
    } catch {
      setReport(undefined);
    }
  }, [reportId]);

  return (
    <AppShell>
      <div className="relative z-10">
        <div className="container max-w-5xl py-10 md:py-14">
          {report === undefined ? (
            <ErrorState
              title="Report not found"
              description="We could not find that verification report. It may have been removed, or the link may be incorrect."
            />
          ) : (
            <TrustReportView report={report} />
          )}
        </div>
      </div>
    </AppShell>
  );
}