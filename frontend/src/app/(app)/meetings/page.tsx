"use client";

import { useState } from "react";
import {
  Video,
  Clock,
  User,
  Sparkles,
  CheckSquare,
  ArrowUpRight,
  ExternalLink,
  MessageSquareCode,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface MeetingItem {
  id: string;
  title: string;
  time: string;
  duration: string;
  platform: "zoom" | "google-meet" | "teams";
  organizer: string;
  participantsCount: number;
  aiActionItems?: string[];
  transcriptSnippet?: string;
}

const MEETINGS_DATA: MeetingItem[] = [
  {
    id: "m1",
    title: "Sprint Planning & Backlog Alignment",
    time: "Today, 2:30 PM",
    duration: "45 min",
    platform: "zoom",
    organizer: "Sarah Chen",
    participantsCount: 8,
    aiActionItems: [
      "David to deploy backend auth service changes by Friday.",
      "Review Confluence specs before next design review.",
    ],
    transcriptSnippet: "Sarah: Let's focus on backend integration. David, please ensure the Express router configuration is finalized and push it to production.",
  },
  {
    id: "m2",
    title: "AI Pipeline & Priority Model Review",
    time: "Tomorrow, 10:00 AM",
    platform: "teams",
    duration: "30 min",
    organizer: "Alex Rivera",
    participantsCount: 4,
    aiActionItems: [
      "Tune confidence thresholds for automatic duplicate merging.",
    ],
  },
  {
    id: "m3",
    title: "Weekly Stakeholder Synchronization",
    time: "July 12, 4:00 PM",
    platform: "google-meet",
    duration: "60 min",
    organizer: "Jordan Park",
    participantsCount: 12,
  },
];

export default function MeetingsPage() {
  const [selectedId, setSelectedId] = useState<string>("m1");

  const selectedMeeting = MEETINGS_DATA.find((m) => m.id === selectedId);

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-[var(--font-size-xl)] font-bold text-[var(--color-text-primary)]">
          Meetings & Transcripts
        </h1>
        <p className="text-[var(--font-size-sm)] text-[var(--color-text-muted)]">
          Consolidated video calls, calendar synchronization, and AI transcript action-items
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
        {/* Left Column: Scheduled Meetings */}
        <div className="space-y-4">
          <div className="p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)] space-y-4">
            <h3 className="text-[var(--font-size-md)] font-bold text-[var(--color-text-primary)]">
              Scheduled Meetings
            </h3>

            <div className="space-y-3">
              {MEETINGS_DATA.map((meeting) => {
                const isSelected = meeting.id === selectedId;
                return (
                  <div
                    key={meeting.id}
                    onClick={() => setSelectedId(meeting.id)}
                    className={cn(
                      "p-4 rounded-lg border cursor-pointer transition-all flex justify-between items-center gap-4",
                      isSelected
                        ? "bg-[var(--color-accent-blue-glow)] border-[var(--color-accent-blue)]"
                        : "bg-[var(--color-bg-tertiary)] border-[var(--color-border-default)] hover:border-[var(--color-border-hover)]"
                    )}
                  >
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            "text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded",
                            meeting.platform === "zoom" && "bg-[rgba(59,130,246,0.1)] text-blue-400",
                            meeting.platform === "teams" && "bg-[rgba(139,92,246,0.1)] text-purple-400",
                            meeting.platform === "google-meet" && "bg-[rgba(16,185,129,0.1)] text-emerald-400"
                          )}
                        >
                          {meeting.platform}
                        </span>
                        <span className="text-[11px] text-[var(--color-text-muted)] font-mono flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {meeting.time}
                        </span>
                      </div>
                      <h4 className="text-[var(--font-size-sm)] font-bold text-[var(--color-text-primary)] truncate">
                        {meeting.title}
                      </h4>
                    </div>

                    <ChevronRight className="w-4 h-4 text-[var(--color-text-muted)]" />
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: AI Analysis Panel */}
        <div className="space-y-4">
          {selectedMeeting && (
            <>
              {/* Action items card */}
              <div className="p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)] space-y-4">
                <h3 className="text-[var(--font-size-sm)] font-bold text-[var(--color-text-secondary)] uppercase tracking-wider flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[var(--color-accent-purple)]" />
                  AI Meeting Action Items
                </h3>

                {selectedMeeting.aiActionItems && selectedMeeting.aiActionItems.length > 0 ? (
                  <div className="space-y-2">
                    {selectedMeeting.aiActionItems.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-lg bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] flex items-start gap-2 text-[var(--font-size-xs)]"
                      >
                        <CheckSquare className="w-4 h-4 mt-0.5 text-[var(--color-accent-emerald)] flex-shrink-0" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[var(--font-size-xs)] text-[var(--color-text-muted)]">
                    No action items parsed yet.
                  </p>
                )}
              </div>

              {/* Transcript snippet card */}
              {selectedMeeting.transcriptSnippet && (
                <div className="p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)] space-y-3">
                  <h3 className="text-[var(--font-size-sm)] font-bold text-[var(--color-text-secondary)] uppercase tracking-wider flex items-center gap-2">
                    <MessageSquareCode className="w-4 h-4 text-[var(--color-accent-blue)]" />
                    Transcript Highlight
                  </h3>
                  <div className="p-3 rounded-lg bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)]">
                    <p className="text-[11px] font-mono text-[var(--color-text-secondary)] leading-relaxed italic">
                      &ldquo;{selectedMeeting.transcriptSnippet}&rdquo;
                    </p>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Quick Actions */}
          <div className="p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)] space-y-2">
            <button
              onClick={() => toast.info("Google Meet OAuth connector initiated")}
              className="flex items-center justify-between px-3 py-2.5 rounded-lg bg-[var(--color-bg-tertiary)] hover:bg-[var(--color-bg-hover)] text-[var(--font-size-xs)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] border border-[var(--color-border-default)] transition-colors w-full"
            >
              <span>Connect Meet API</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
