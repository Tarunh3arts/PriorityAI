"use client";

import {
  ClipboardCopy,
  Download,
  FileText,
  Calendar,
  Sparkles,
  TrendingUp,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";

export default function ReportsPortalPage() {
  const handleExport = (format: "csv" | "json" | "pdf") => {
    toast.success(`Exported system report as ${format.toUpperCase()}! Check downloads.`);
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-[var(--font-size-xl)] font-bold text-[var(--color-text-primary)]">
          System Reports & Audits
        </h1>
        <p className="text-[var(--font-size-sm)] text-[var(--color-text-muted)]">
          Generate consolidated metrics, export task databases, and audit workspace changes
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6">
        {/* Left Column: Report categories */}
        <div className="p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)] space-y-4">
          <h3 className="text-[var(--font-size-md)] font-bold text-[var(--color-text-primary)] flex items-center gap-2">
            <ClipboardCopy className="w-5 h-5 text-[var(--color-accent-blue)]" />
            Consolidated Reports Archive
          </h3>

          <div className="space-y-3">
            {[
              { title: "Q3 Workload Bottlenecks & Priority Trends", date: "Updated Today, 9:00 AM", desc: "Detailed summary mapping project blocker paths, high confidence scores, and adapter latency logs." },
              { title: "Weekly Integration Sync Report", date: "Generated July 5", desc: "Performance overview detailing synced item status rates across Slack, Jira, Gmail and Calendar." },
              { title: "Monthly Team Productivity & Overload Diagnostics", date: "Generated June 30", desc: "Audit trail detailing completion ratings, active streak metrics, and critical overload predictions." },
            ].map((report, idx) => (
              <div
                key={idx}
                className="p-4 rounded-lg bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] space-y-3"
              >
                <div>
                  <h4 className="text-[var(--font-size-xs)] font-bold text-[var(--color-text-primary)]">
                    {report.title}
                  </h4>
                  <p className="text-[10px] text-[var(--color-text-muted)] font-mono mt-0.5">{report.date}</p>
                </div>
                <p className="text-[var(--font-size-xs)] text-[var(--color-text-secondary)] leading-relaxed">
                  {report.desc}
                </p>

                <div className="flex gap-2 justify-end pt-2 border-t border-[var(--color-border-subtle)]">
                  <button
                    onClick={() => handleExport("csv")}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded bg-[var(--color-bg-surface)] hover:bg-[var(--color-bg-hover)] border border-[var(--color-border-default)] text-[10px] font-medium text-[var(--color-text-secondary)] transition-colors"
                  >
                    <Download className="w-3 h-3" /> CSV
                  </button>
                  <button
                    onClick={() => handleExport("json")}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded bg-[var(--color-bg-surface)] hover:bg-[var(--color-bg-hover)] border border-[var(--color-border-default)] text-[10px] font-medium text-[var(--color-text-secondary)] transition-colors"
                  >
                    <Download className="w-3 h-3" /> JSON
                  </button>
                  <button
                    onClick={() => handleExport("pdf")}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded bg-[var(--color-accent-blue)] hover:bg-[var(--color-accent-blue-hover)] text-white text-[10px] font-medium transition-colors"
                  >
                    <FileText className="w-3 h-3" /> PDF
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: General Stats widget */}
        <div className="space-y-4">
          <div className="p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)] space-y-4">
            <h3 className="text-[var(--font-size-sm)] font-bold text-[var(--color-text-secondary)] uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[var(--color-accent-purple)]" />
              Diagnostic Logs Status
            </h3>
            <div className="space-y-3.5 text-[var(--font-size-xs)] text-[var(--color-text-secondary)]">
              <div className="flex justify-between items-center">
                <span>Database clusters</span>
                <span className="text-emerald-400 font-mono">100% OK</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Integrations status</span>
                <span className="text-emerald-400 font-mono">All synced</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Last export date</span>
                <span className="font-mono">Yesterday</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
