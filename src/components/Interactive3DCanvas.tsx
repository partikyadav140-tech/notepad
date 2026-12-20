"use client";

import React, { useEffect, useRef } from "react";

/**
 * Lightweight 60fps interactive starfield / glowing particle field
 * that subtly reacts to pointer movement. Respects reduced motion.
 */
export function Interactive3DCanvas({
  tint = "indigo",
}: {
  tint?: "indigo" | "cyan" | "emerald" | "rose";
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;

    const palettes: Record<string, string[]> = {
      indigo: ["rgba(129,140,248,", "rgba(56,189,248,", "rgba(232,121,249,"],
      cyan: ["rgba(34,211,238,", "rgba(99,102,241,", "rgba(244,114,182,"],
      emerald: ["rgba(52,211,153,", "rgba(56,189,248,", "rgba(129,140,248,"],
      rose: ["rgba(251,113,133,", "rgba(167,139,250,", "rgba(251,191,36,"],
    };
    const colors = palettes[tint] ?? palettes.indigo;

    let rafId = 0;
    let w = (canvas.width = canvas.offsetWidth);
    let h = (canvas.height = canvas.offsetHeight);

    const onResize = () => {
      if (!canvas) return;
      w = canvas.width = canvas.offsetWidth;
      h = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener("resize", onResize);

    const count = Math.min(48, Math.max(22, Math.floor((w * h) / 26000)));
    const particles = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 2 + 1,
      c: colors[i % colors.length],
      a: Math.random() * 0.5 + 0.25,
    }));

    let mx = w * 0.5;
    let my = h * 0.4;
    let pointerActive = false;

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mx = e.clientX - rect.left;
      my = e.clientY - rect.top;
      pointerActive = mx >= 0 && my >= 0 && mx <= rect.width && my <= rect.height;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const draw = () => {
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;

        if (pointerActive) {
          const dx = p.x - mx;
          const dy = p.y - my;
          const d = Math.hypot(dx, dy);
          if (d < 130 && d > 1) {
            p.x += (dx / d) * 0.45;
            p.y += (dy / d) * 0.45;
          }
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `${p.c}${p.a})`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dist = Math.hypot(p.x - q.x, p.y - q.y);
          if (dist < 115) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `${p.c}${((1 - dist / 115) * 0.16).toFixed(3)})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onMove);
    };
  }, [tint]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
}
