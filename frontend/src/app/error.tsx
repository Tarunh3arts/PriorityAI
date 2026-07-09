"use client";

import { useEffect } from "react";
import { Sparkles, RotateCcw } from "lucide-react";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen bg-surface-primary grid-pattern flex flex-col items-center justify-center p-6 text-center">
      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent-blue to-accent-purple flex items-center justify-center mb-8">
        <Sparkles className="w-6 h-6 text-white" />
      </div>

      <h1 className="text-4xl font-bold text-text-primary mb-3 tracking-tight">
        System Interrupted
      </h1>
      <p className="text-sm text-text-muted max-w-sm mb-8 leading-relaxed">
        PriorityAI encountered a runtime exception. This issue has been logged for diagnosis.
      </p>

      <button
        onClick={() => reset()}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent-blue hover:bg-accent-blue-hover text-white text-sm font-medium transition-all duration-300 active:scale-[0.97]"
      >
        <RotateCcw className="w-4 h-4" />
        Attempt recovery
      </button>
    </div>
  );
}
