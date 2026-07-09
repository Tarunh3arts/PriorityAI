"use client";

import { useRef } from "react";

export function VideoLogo({ className = "" }: { className?: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleMouseEnter = () => {
    if (videoRef.current) {
      videoRef.current.play().catch(() => {
        // Handle potential autoplay errors silently
      });
    }
  };

  const handleMouseLeave = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };

  return (
    <div
      className={`relative w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center bg-surface-primary border border-border-default ${className}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <video
        ref={videoRef}
        src="/logo.mp4"
        muted
        playsInline
        className="w-full h-full object-cover"
      />
    </div>
  );
}
