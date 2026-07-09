"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/auth-provider";
import { Sparkles } from "lucide-react";
import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.push("/dashboard");
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading) return null;
  if (isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-surface-primary grid-pattern flex">
      {/* Left — Branding */}
      <div className="hidden lg:flex flex-col justify-between w-[480px] p-10 bg-surface-secondary border-r border-border-subtle">
        <Link href="/" className="flex items-center gap-2.5 no-underline">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-accent-blue to-accent-purple flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <span className="font-semibold text-lg text-text-primary tracking-tight">
            PriorityAI
          </span>
        </Link>

        <div>
          <h2 className="text-3xl font-bold text-text-primary leading-tight mb-4">
            Your work,{" "}
            <span className="gradient-text">intelligently</span>{" "}
            organized.
          </h2>
          <p className="text-base text-text-secondary leading-relaxed">
            Stop drowning in scattered tasks across Jira, Slack, email, and calendars.
            PriorityAI unifies everything into one AI-prioritized command center.
          </p>
        </div>

        <p className="text-xs text-text-muted">
          © {new Date().getFullYear()} PriorityAI. All rights reserved.
        </p>
      </div>

      {/* Right — Auth Form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-[400px]">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2.5 mb-8 justify-center">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-accent-blue to-accent-purple flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-semibold text-lg text-text-primary tracking-tight">
              PriorityAI
            </span>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
