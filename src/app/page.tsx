"use client";

import React, { useState } from "react";
import WorkloadBuilder from "@/components/WorkloadBuilder";
import ResultsDashboard from "@/components/ResultsDashboard";
import {
  generateCostReport,
  ReportSummary,
  WorkloadLineInput,
} from "@/lib/cost-engine";

export default function HomePage() {
  const [report, setReport] = useState<ReportSummary | null>(null);

  function handleCalculate(lines: WorkloadLineInput[]) {
    const computed = generateCostReport(lines);
    setReport(computed);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="space-y-8">
      {!report ? (
        <WorkloadBuilder onCalculate={handleCalculate} />
      ) : (
        <ResultsDashboard
          report={report}
          onEditInputs={() => setReport(null)}
        />
      )}
    </div>
  );
}
