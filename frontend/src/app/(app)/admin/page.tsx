"use client";

import {
  Users,
  ShieldAlert,
  Server,
  Database,
  Cpu,
  CpuIcon,
  ChevronRight,
  TrendingUp,
} from "lucide-react";
import { capitalize } from "@/lib/utils";

interface AdminUser {
  name: string;
  email: string;
  role: "admin" | "engineer" | "manager";
  status: "active" | "suspended";
  joined: string;
}

const ADMIN_USERS: AdminUser[] = [
  { name: "Sarah Chen", email: "sarah@priorityai.com", role: "admin", status: "active", joined: "1 month ago" },
  { name: "Alex Rivera", email: "alex@priorityai.com", role: "engineer", status: "active", joined: "2 weeks ago" },
  { name: "Jordan Park", email: "jordan@priorityai.com", role: "manager", status: "active", joined: "3 days ago" },
];

export default function AdminPortalPage() {
  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-[var(--font-size-xl)] font-bold text-[var(--color-text-primary)]">
          Admin Control Center
        </h1>
        <p className="text-[var(--font-size-sm)] text-[var(--color-text-muted)]">
          Global user permissions, database clusters, and AI execution pipelines
        </p>
      </div>

      {/* Infrastructure Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)] space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded bg-blue-950 flex items-center justify-center">
              <Server className="w-4.5 h-4.5 text-blue-400" />
            </div>
            <div>
              <span className="text-[10px] text-[var(--color-text-muted)] uppercase block">API Gateways</span>
              <span className="text-[var(--font-size-md)] font-bold text-[var(--color-text-primary)]">Cluster Online</span>
            </div>
          </div>
          <div className="flex justify-between items-center text-[10px] pt-1 text-[var(--color-text-muted)]">
            <span>Latency: 12ms</span>
            <span className="text-emerald-400">99.98% uptime</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)] space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded bg-purple-950 flex items-center justify-center">
              <Cpu className="w-4.5 h-4.5 text-purple-400" />
            </div>
            <div>
              <span className="text-[10px] text-[var(--color-text-muted)] uppercase block">AI Adapter Threads</span>
              <span className="text-[var(--font-size-md)] font-bold text-[var(--color-text-primary)]">Active Engine</span>
            </div>
          </div>
          <div className="flex justify-between items-center text-[10px] pt-1 text-[var(--color-text-muted)]">
            <span>Queue: 0 pending</span>
            <span className="text-emerald-400">Idle</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)] space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded bg-cyan-950 flex items-center justify-center">
              <Database className="w-4.5 h-4.5 text-cyan-400" />
            </div>
            <div>
              <span className="text-[10px] text-[var(--color-text-muted)] uppercase block">Prisma Dev SQLite</span>
              <span className="text-[var(--font-size-md)] font-bold text-[var(--color-text-primary)]">Healthy Cluster</span>
            </div>
          </div>
          <div className="flex justify-between items-center text-[10px] pt-1 text-[var(--color-text-muted)]">
            <span>Size: 12.4 MB</span>
            <span className="text-emerald-400">Optimized</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6">
        {/* User permissions */}
        <div className="p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)] space-y-4">
          <h3 className="text-[var(--font-size-md)] font-bold text-[var(--color-text-primary)] flex items-center gap-2">
            <Users className="w-5 h-5 text-[var(--color-accent-blue)]" />
            User Management & Access
          </h3>

          <div className="space-y-2">
            {ADMIN_USERS.map((user) => (
              <div
                key={user.email}
                className="p-3.5 rounded-lg bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] flex flex-col sm:flex-row justify-between sm:items-center gap-3"
              >
                <div>
                  <h4 className="text-[var(--font-size-xs)] font-bold text-[var(--color-text-primary)]">
                    {user.name}
                  </h4>
                  <p className="text-[11px] text-[var(--color-text-muted)] mt-0.5">{user.email}</p>
                </div>

                <div className="flex items-center gap-4 text-right">
                  <div>
                    <span className="text-[9px] text-[var(--color-text-muted)] block uppercase">Role</span>
                    <span className="text-[10px] font-bold text-[var(--color-text-secondary)] font-mono">
                      {user.role}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] text-[var(--color-text-muted)] block uppercase">Status</span>
                    <span className="text-[10px] font-bold text-emerald-400 uppercase">{user.status}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Global Pipeline settings */}
        <div className="p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)] space-y-4">
          <h3 className="text-[var(--font-size-sm)] font-bold text-[var(--color-text-secondary)] uppercase tracking-wider flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-[var(--color-accent-purple)]" />
            Pipeline Diagnostics
          </h3>
          <div className="space-y-3.5 text-[var(--font-size-xs)] text-[var(--color-text-secondary)]">
            <div className="flex justify-between items-center">
              <span>Auto-backup</span>
              <span className="font-mono text-emerald-400">Daily</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Token Encryption</span>
              <span className="font-mono text-emerald-400">AES-256</span>
            </div>
            <div className="flex justify-between items-center">
              <span>API Gateway Rate limit</span>
              <span className="font-mono">100 req/min</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
