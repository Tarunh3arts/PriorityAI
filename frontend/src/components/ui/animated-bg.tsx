"use client";

import { useEffect, useRef } from "react";

export function AnimatedBackgroundCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    const spacing = 24;
    let gridPoints: { x: number; y: number }[] = [];

    const resizeAndCreateGrid = () => {
      const dpr = window.devicePixelRatio || 1;
      const width = window.innerWidth;
      const height = window.innerHeight;

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);

      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      gridPoints = [];
      const cols = Math.floor(width / spacing);
      const rows = Math.floor(height / spacing);

      const offsetX = (width - cols * spacing) / 2;
      const offsetY = (height - rows * spacing) / 2;

      for (let i = 0; i <= cols; i++) {
        for (let j = 0; j <= rows; j++) {
          gridPoints.push({
            x: offsetX + i * spacing,
            y: offsetY + j * spacing,
          });
        }
      }
    };

    const render = (time: number) => {
      // We must clear using physical pixels because we scaled the context
      ctx.clearRect(0, 0, canvas.width / (window.devicePixelRatio || 1), canvas.height / (window.devicePixelRatio || 1));

      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      const screenWidth = window.innerWidth;

      const maskInnerRadius = screenWidth * 0.15;
      const maskOuterRadius = screenWidth * 0.4;

      gridPoints.forEach((dot) => {
        const dx = dot.x - cx;
        const dy = dot.y - cy;
        const distance = Math.sqrt(dx * dx + dy * dy);

        let maskAlpha = 0;
        if (distance > maskOuterRadius) {
          maskAlpha = 1;
        } else if (distance > maskInnerRadius) {
          maskAlpha = (distance - maskInnerRadius) / (maskOuterRadius - maskInnerRadius);
        }

        if (maskAlpha <= 0) return;

        // Domino wave logic
        const wave = Math.sin(dot.x * 0.015 + dot.y * 0.015 - time * 0.003);
        const scale = (wave + 1) / 2; // maps -1..1 to 0..1

        const radius = 0.5 + scale * 1.0; // 0.5px to 1.5px
        const alpha = (0.1 + scale * 0.7) * maskAlpha;

        ctx.beginPath();
        ctx.arc(dot.x, dot.y, radius, 0, Math.PI * 2);
        // Bright blue color mapping to tailwind blue-300
        ctx.fillStyle = `rgba(147, 197, 253, ${alpha})`;
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    window.addEventListener("resize", resizeAndCreateGrid);
    resizeAndCreateGrid();
    animationFrameId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("resize", resizeAndCreateGrid);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute top-0 left-0 w-full h-full z-0 pointer-events-none"
    />
  );
}
