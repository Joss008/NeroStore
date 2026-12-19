"use client";

import React, { useRef } from "react";

interface LiquidGlassCardProps {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "article" | "section";
  interactive?: boolean;
}

/**
 * Liquid Glass container with pointer-tracked specular light refraction.
 * Updates CSS custom properties directly on the element ref to avoid re-renders.
 */
export default function LiquidGlassCard({
  children,
  className = "",
  as: Tag = "div",
  interactive = true,
}: LiquidGlassCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!interactive || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    ref.current.style.setProperty("--gx", `${x.toFixed(1)}%`);
    ref.current.style.setProperty("--gy", `${y.toFixed(1)}%`);
  }

  function handlePointerLeave() {
    if (!interactive || !ref.current) return;
    ref.current.style.setProperty("--gx", "50%");
    ref.current.style.setProperty("--gy", "18%");
  }

  return (
    <Tag
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`liquid-glass-card ${className}`}
    >
      {children}
    </Tag>
  );
}
