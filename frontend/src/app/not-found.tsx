"use client";

import Link from "next/link";
import { Sparkles, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-surface-primary grid-pattern flex flex-col items-center justify-center p-6 text-center">
      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent-blue to-accent-purple flex items-center justify-center mb-8">
        <Sparkles className="w-6 h-6 text-white" />
      </div>

      <h1 className="text-6xl font-bold text-text-primary leading-none mb-3">
        404
      </h1>
      <h2 className="text-lg font-bold text-text-secondary mb-4">
        Page Not Found
      </h2>
      <p className="text-sm text-text-muted max-w-sm mb-8 leading-relaxed">
        The workspace path you requested doesn&apos;t exist or has been moved to another quadrant.
      </p>

      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-surface-secondary hover:bg-surface-hover border border-border-default text-sm font-medium text-text-secondary hover:text-text-primary transition-all duration-300 no-underline"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to command center
      </Link>
    </div>
  );
}
