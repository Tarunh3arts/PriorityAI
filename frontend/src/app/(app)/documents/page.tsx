"use client";

import { useState } from "react";
import {
  FileText,
  Search,
  Sparkles,
  ExternalLink,
  Users,
  Eye,
  Clock,
  Compass,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface DocItem {
  id: string;
  title: string;
  source: "confluence" | "google-docs" | "notion";
  updatedAt: string;
  aiSummary: string;
  actionItems: string[];
}

const DOCUMENTS: DocItem[] = [
  {
    id: "doc1",
    title: "PriorityAI Technical Architecture Specification",
    source: "confluence",
    updatedAt: "3 hours ago",
    aiSummary: "Architectural blueprint detailing Next.js 15 app router layouts and integration adapters connecting to the node express backend database models.",
    actionItems: [
      "David: finalise API interceptor mappings.",
      "Integrate React Flow canvas controls.",
    ],
  },
  {
    id: "doc2",
    title: "Q3 SaaS Platform Product Requirements Document",
    source: "google-docs",
    updatedAt: "Yesterday",
    aiSummary: "Product timeline outlining key enterprise milestones for duplicate task detectors, OAuth setups, and Pomodoro focus dashboard components.",
    actionItems: [
      "Prepare mockups for stakeholder review.",
      "Define confidence threshold ranges.",
    ],
  },
  {
    id: "doc3",
    title: "OAuth Connector Flow Guidelines",
    source: "notion",
    updatedAt: "3 days ago",
    aiSummary: "Implementation checklist outlining how to redirect, authenticate and secure access keys connecting Jira, GitHub and Outlook.",
    actionItems: [
      "Configure redirect callback endpoints in local environment settings.",
    ],
  },
];

export default function DocumentsPage() {
  const [selectedId, setSelectedId] = useState<string>("doc1");
  const selectedDoc = DOCUMENTS.find((d) => d.id === selectedId);

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-[var(--font-size-xl)] font-bold text-[var(--color-text-primary)]">
          Document Intelligence
        </h1>
        <p className="text-[var(--font-size-sm)] text-[var(--color-text-muted)]">
          Parse project specs, PRDs, and guides to auto-extract actionable tasks
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
        {/* Left Column: Docs list */}
        <div className="space-y-4">
          <div className="p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)] space-y-4">
            <h3 className="text-[var(--font-size-md)] font-bold text-[var(--color-text-primary)]">
              Synced Documents
            </h3>
            <div className="space-y-3.5">
              {DOCUMENTS.map((doc) => {
                const isSelected = doc.id === selectedId;
                return (
                  <div
                    key={doc.id}
                    onClick={() => setSelectedId(doc.id)}
                    className={cn(
                      "p-4 rounded-lg border cursor-pointer transition-all space-y-2",
                      isSelected
                        ? "bg-[var(--color-accent-blue-glow)] border-[var(--color-accent-blue)]"
                        : "bg-[var(--color-bg-tertiary)] border-[var(--color-border-default)] hover:border-[var(--color-border-hover)]"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={cn(
                          "text-[9px] font-bold uppercase px-1.5 py-0.5 rounded",
                          doc.source === "confluence" && "bg-blue-950 text-blue-400",
                          doc.source === "google-docs" && "bg-emerald-950 text-emerald-400",
                          doc.source === "notion" && "bg-zinc-800 text-zinc-300"
                        )}
                      >
                        {doc.source}
                      </span>
                      <span className="text-[10px] text-[var(--color-text-muted)] flex items-center gap-1 font-mono">
                        <Clock className="w-3 h-3" /> {doc.updatedAt}
                      </span>
                    </div>
                    <h4 className="text-[var(--font-size-sm)] font-bold text-[var(--color-text-primary)] line-clamp-1">
                      {doc.title}
                    </h4>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: AI Document Parser Details */}
        {selectedDoc && (
          <div className="space-y-4">
            {/* AI Summary */}
            <div className="p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)] space-y-3">
              <h3 className="text-[var(--font-size-sm)] font-bold text-[var(--color-text-secondary)] uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[var(--color-accent-purple)]" />
                AI Document Digest
              </h3>
              <p className="text-[var(--font-size-xs)] text-[var(--color-text-secondary)] leading-relaxed bg-[var(--color-bg-tertiary)] p-3 rounded-lg border border-[var(--color-border-default)]">
                {selectedDoc.aiSummary}
              </p>
            </div>

            {/* Action Items */}
            <div className="p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)] space-y-3">
              <h3 className="text-[var(--font-size-sm)] font-bold text-[var(--color-text-secondary)] uppercase tracking-wider flex items-center gap-2">
                <Compass className="w-4 h-4 text-[var(--color-accent-blue)]" />
                Parsed Actionable Items
              </h3>
              <div className="space-y-2">
                {selectedDoc.actionItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] text-[11px] text-[var(--color-text-primary)] flex items-start gap-2"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent-blue)] mt-1.5 flex-shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
