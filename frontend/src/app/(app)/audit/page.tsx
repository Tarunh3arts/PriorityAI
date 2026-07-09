"use client";

import {
  ShieldCheck,
  Lock,
  Key,
  Globe,
  RefreshCw,
  Terminal,
} from "lucide-react";
import { formatRelativeTime } from "@/lib/utils";

interface AuditLog {
  id: string;
  action: string;
  user: string;
  ip: string;
  time: string;
  status: "success" | "warning" | "failed";
}

const AUDIT_LOGS: AuditLog[] = [
  { id: "a1", action: "User Login Session Initiated", user: "sarah@priorityai.com", ip: "192.168.1.42", time: "10 minutes ago", status: "success" },
  { id: "a2", action: "API Access Key Generated (pai_live_...)", user: "sarah@priorityai.com", ip: "192.168.1.42", time: "1 hour ago", status: "success" },
  { id: "a3", action: "Jira Integration Connected via OAuth", user: "sarah@priorityai.com", ip: "192.168.1.42", time: "2 hours ago", status: "success" },
  { id: "a4", action: "Failed Authentication Attempt", user: "unknown@visitor.com", ip: "185.220.101.4", time: "4 hours ago", status: "failed" },
];

export default function SecurityAuditPage() {
  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-[var(--font-size-xl)] font-bold text-[var(--color-text-primary)]">
          Security & Access Audit
        </h1>
        <p className="text-[var(--font-size-sm)] text-[var(--color-text-muted)]">
          Cryptographic token audits, active login session history, and external API requests
        </p>
      </div>

      {/* Main Audit log list */}
      <div className="p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)] space-y-4">
        <h3 className="text-[var(--font-size-md)] font-bold text-[var(--color-text-primary)] flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[var(--color-accent-blue)]" />
          Active Security Logs
        </h3>

        <div className="space-y-3">
          {AUDIT_LOGS.map((log) => (
            <div
              key={log.id}
              className="p-4 rounded-lg bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] flex flex-col md:flex-row justify-between md:items-center gap-4"
            >
              <div className="flex gap-3">
                <div className="mt-0.5">
                  {log.status === "failed" ? (
                    <div className="w-8 h-8 rounded-full bg-[rgba(239,68,68,0.1)] flex items-center justify-center">
                      <Lock className="w-4 h-4 text-[var(--color-accent-red)]" />
                    </div>
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-[rgba(16,185,129,0.1)] flex items-center justify-center">
                      <ShieldCheck className="w-4 h-4 text-[var(--color-accent-emerald)]" />
                    </div>
                  )}
                </div>
                <div>
                  <h4 className="text-[var(--font-size-xs)] font-bold text-[var(--color-text-primary)]">
                    {log.action}
                  </h4>
                  <p className="text-[11px] text-[var(--color-text-muted)] mt-0.5">
                    User: {log.user} · Host: {log.ip}
                  </p>
                </div>
              </div>

              <div className="text-right self-start md:self-center">
                <span className="text-[10px] text-[var(--color-text-muted)] font-mono block">
                  {log.time}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
