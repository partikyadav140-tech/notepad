"use client";

import React, { useRef, useState } from "react";

/**
 * Hardware-accelerated 3D tilt container with dynamic specular glare.
 * Works with mouse hover AND mobile touch drag!
 */
export function Tilt3D({
  children,
  className = "",
  maxTilt = 14,
  glare = true,
  initialRotateX = 0,
  initialRotateY = 0,
}: {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  glare?: boolean;
  initialRotateX?: number;
  initialRotateY?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [rot, setRot] = useState({ x: initialRotateX, y: initialRotateY });
  const [glarePos, setGlarePos] = useState({ x: 50, y: 30, opacity: 0 });
  const [active, setActive] = useState(false);

  const updateTilt = (clientX: number, clientY: number) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
    setRot({
      x: (0.5 - py) * maxTilt * 2,
      y: (px - 0.5) * maxTilt * 2,
    });
    setGlarePos({ x: px * 100, y: py * 100, opacity: 0.22 });
    setActive(true);
  };

  const reset = () => {
    setRot({ x: initialRotateX, y: initialRotateY });
    setGlarePos((g) => ({ ...g, opacity: 0 }));
    setActive(false);
  };

  return (
    <div
      ref={ref}
      onPointerMove={(e) => updateTilt(e.clientX, e.clientY)}
      onPointerLeave={reset}
      onPointerUp={reset}
      className={`perspective-1600 ${className}`}
    >
      <div
        className="relative preserve-3d h-full w-full"
        style={{
          transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg)`,
          transition: active
            ? "transform 80ms linear"
            : "transform 650ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        {children}
        {glare && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
            style={{
              opacity: glarePos.opacity,
              background: `radial-gradient(circle at ${glarePos.x}% ${glarePos.y}%, rgba(255,255,255,0.55), transparent 58%)`,
            }}
          />
        )}
      </div>
    </div>
  );
}
