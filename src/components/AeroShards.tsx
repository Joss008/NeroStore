"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import "./AeroShards.css";

export interface AeroShardsProps {
  shardColor?: string;
  accentColor?: string;
  backgroundColor?: string;
  placement?: "full" | "left" | "right" | "center";
  markers?: "plus" | "dots" | "none";
  count?: number;
  shardSize?: number;
  speed?: number;
  vignette?: number;
  mouseInteraction?: boolean;
  pulseOnClick?: boolean;
  holdToGather?: boolean;
  paused?: boolean;
  dpr?: number;
  className?: string;
  style?: CSSProperties;
}

interface Shard {
  level: number;
  phase: number;
  lane: number;
  size: number;
  sides: number;
  verts: [number, number][];
  tiltPhase: number;
  tiltSpeed: number;
  tint: number;
  ox: number;
  oy: number;
  vx: number;
  vy: number;
  flash: number;
  spin: number;
  gather: number;
  slotAngle: number;
  slotRadius: number;
}

interface Marker {
  level: number;
  u: number;
  v: number;
  blinkPhase: number;
  blinkRate: number;
  hasBlink: boolean;
}

interface PulseRing {
  x: number;
  y: number;
  age: number;
}

const DEPTHS = [1.0, 1.35, 1.8, 2.4, 3.2];
const LEVEL_SHARE = [0.24, 0.22, 0.2, 0.18, 0.16];
const LEVEL_ALPHA = [0.9, 0.7, 0.5, 0.34, 0.22];
const FULL_SLOPES: [number, number][] = [
  [0.18, -0.72],
  [-0.65, 0.08],
  [0.52, -0.08],
  [-0.22, 0.58],
  [0.72, 0.26],
];

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  const num = parseInt(clean.slice(0, 6), 16);
  if (Number.isNaN(num)) return [137, 106, 189];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function mixRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

function createRng(seed: number) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export default function AeroShards({
  shardColor = "#ef4444",
  accentColor = "#fb7185",
  backgroundColor = "transparent",
  placement = "full",
  markers = "plus",
  count = 420,
  shardSize = 1,
  speed = 1,
  vignette = 0.3,
  mouseInteraction = true,
  pulseOnClick = true,
  holdToGather = true,
  paused = false,
  dpr = 2,
  className = "",
  style,
}: AeroShardsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const propsRef = useRef({
    shardColor,
    accentColor,
    backgroundColor,
    placement,
    markers,
    count,
    shardSize,
    speed,
    vignette,
    mouseInteraction,
    pulseOnClick,
    holdToGather,
    paused,
    dpr,
  });
  propsRef.current = {
    shardColor,
    accentColor,
    backgroundColor,
    placement,
    markers,
    count,
    shardSize,
    speed,
    vignette,
    mouseInteraction,
    pulseOnClick,
    holdToGather,
    paused,
    dpr,
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const canvas = document.createElement("canvas");
    canvas.className = "aero-shards-canvas";
    container.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rng = createRng(1337);
    const totalCount = Math.max(80, Math.min(1400, count));
    const shards: Shard[] = [];

    let created = 0;
    for (let level = 0; level < DEPTHS.length; level++) {
      const n =
        level === DEPTHS.length - 1
          ? totalCount - created
          : Math.round(totalCount * LEVEL_SHARE[level]);
      created += n;

      for (let i = 0; i < n; i++) {
        const sides = rng() < 0.55 ? 3 : rng() < 0.8 ? 4 : 5;
        const verts: [number, number][] = [];
        const baseAngle = rng() * Math.PI * 2;
        const stretch = 0.4 + rng() * 0.45;
        for (let v = 0; v < sides; v++) {
          const ang = baseAngle + ((v + (rng() - 0.5) * 0.45) * Math.PI * 2) / sides;
          verts.push([Math.cos(ang), Math.sin(ang) * stretch]);
        }

        shards.push({
          level,
          phase: (i + rng()) / Math.max(1, n),
          lane: (rng() * 2 - 1) * 0.85,
          size: 0.65 + rng() * 1.15,
          sides,
          verts,
          tiltPhase: rng() * Math.PI * 2,
          tiltSpeed: 0.5 + rng() * 0.9,
          tint: rng(),
          ox: 0,
          oy: 0,
          vx: 0,
          vy: 0,
          flash: 0,
          spin: 0,
          gather: 0,
          slotAngle: rng() * Math.PI * 2,
          slotRadius: 40 + rng() * 110,
        });
      }
    }

    // Survey markers
    const surveyMarkers: Marker[] = [];
    for (let level = 0; level < 4; level++) {
      for (let m = 0; m < 10; m++) {
        surveyMarkers.push({
          level,
          u: 0.08 + rng() * 0.84,
          v: 0.08 + rng() * 0.84,
          blinkPhase: rng() * Math.PI * 2,
          blinkRate: 1.4 + rng() * 2.2,
          hasBlink: rng() < 0.28,
        });
      }
    }

    let width = 1;
    let height = 1;
    let ratio = 1;

    const resize = () => {
      ratio = Math.min(window.devicePixelRatio || 1, propsRef.current.dpr);
      width = Math.max(1, container.clientWidth);
      height = Math.max(1, container.clientHeight);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let pointerX = width * 0.5;
    let pointerY = height * 0.5;
    let inside = false;
    let holding = false;
    let pressTime = 0;
    const rings: PulseRing[] = [];

    const onMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      if (inside) {
        pointerX = e.clientX - rect.left;
        pointerY = e.clientY - rect.top;
      }
    };

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || !propsRef.current.mouseInteraction) return;
      if (
        e.target instanceof Element &&
        e.target.closest('a, button, input, select, textarea, [role="button"]')
      ) {
        return;
      }
      const rect = container.getBoundingClientRect();
      if (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      ) {
        return;
      }
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
      holding = true;
      pressTime = performance.now();
    };

    const onUp = () => {
      if (!holding) return;
      const heldMs = performance.now() - pressTime;
      if (heldMs < 200 && propsRef.current.pulseOnClick) {
        rings.push({ x: pointerX, y: pointerY, age: 0 });
        if (rings.length > 4) rings.shift();
      }
      holding = false;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);

    let raf = 0;
    let last = performance.now();
    let clock = 0;
    let isVisible = true;
    const io = new IntersectionObserver((entries) => {
      isVisible = entries.some((e) => e.isIntersecting);
    });
    io.observe(container);

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!isVisible || document.hidden) {
        last = now;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      const p = propsRef.current;
      if (!p.paused && !reducedMotion) {
        clock += dt * p.speed;
      }

      const baseRgb = hexToRgb(p.shardColor);
      const accentRgb = hexToRgb(p.accentColor);

      ctx.clearRect(0, 0, width, height);
      if (p.backgroundColor && p.backgroundColor !== "transparent") {
        ctx.fillStyle = p.backgroundColor;
        ctx.fillRect(0, 0, width, height);
      }

      // Parallax offset
      const pxNorm = inside && p.mouseInteraction ? pointerX / width - 0.5 : 0;
      const pyNorm = inside && p.mouseInteraction ? pointerY / height - 0.5 : 0;

      // Update pulse rings
      for (let i = rings.length - 1; i >= 0; i--) {
        rings[i].age += dt;
        if (rings[i].age > 2.2) rings.splice(i, 1);
      }

      const isGathering =
        holding && p.holdToGather && p.mouseInteraction && performance.now() - pressTime > 180;

      // Draw ribbons back-to-front
      for (let level = DEPTHS.length - 1; level >= 0; level--) {
        const depth = DEPTHS[level];
        const parallaxX = -pxNorm * 42 * (1 / depth);
        const parallaxY = -pyNorm * 28 * (1 / depth);
        const slope = FULL_SLOPES[level];

        // Markers at this depth
        if (p.markers !== "none" && level < 4) {
          let nearestIdx = -1;
          let nearestDist = 90;
          if (inside && p.mouseInteraction) {
            for (let m = 0; m < surveyMarkers.length; m++) {
              const mk = surveyMarkers[m];
              if (mk.level !== level) continue;
              const mx = ((mk.u - clock * 0.012 * (1 / depth)) % 1 + 1) % 1 * width + parallaxX;
              const my = mk.v * height + parallaxY;
              const d = Math.hypot(mx - pointerX, my - pointerY);
              if (d < nearestDist) {
                nearestDist = d;
                nearestIdx = m;
              }
            }
          }

          for (let m = 0; m < surveyMarkers.length; m++) {
            const mk = surveyMarkers[m];
            if (mk.level !== level) continue;
            const mx = ((mk.u - clock * 0.012 * (1 / depth)) % 1 + 1) % 1 * width + parallaxX;
            const my = mk.v * height + parallaxY;
            const blink = mk.hasBlink
              ? 0.4 + 0.6 * Math.sin(clock * mk.blinkRate + mk.blinkPhase)
              : 0.55;
            const isTarget = m === nearestIdx;
            const alpha = LEVEL_ALPHA[level] * 0.45 * blink + (isTarget ? 0.35 : 0);

            ctx.strokeStyle = `rgba(${accentRgb[0]}, ${accentRgb[1]}, ${accentRgb[2]}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            const arm = isTarget ? 6 : 4;
            if (p.markers === "plus") {
              ctx.beginPath();
              ctx.moveTo(mx - arm, my);
              ctx.lineTo(mx + arm, my);
              ctx.moveTo(mx, my - arm);
              ctx.lineTo(mx, my + arm);
              ctx.stroke();
            } else {
              ctx.fillStyle = ctx.strokeStyle;
              ctx.beginPath();
              ctx.arc(mx, my, isTarget ? 2.2 : 1.5, 0, Math.PI * 2);
              ctx.fill();
            }

            if (isTarget) {
              const box = 12;
              const corner = 4;
              ctx.beginPath();
              ctx.moveTo(mx - box, my - box + corner);
              ctx.lineTo(mx - box, my - box);
              ctx.lineTo(mx - box + corner, my - box);
              ctx.moveTo(mx + box - corner, my - box);
              ctx.lineTo(mx + box, my - box);
              ctx.lineTo(mx + box, my - box + corner);
              ctx.moveTo(mx - box, my + box - corner);
              ctx.lineTo(mx - box, my + box);
              ctx.lineTo(mx - box + corner, my + box);
              ctx.moveTo(mx + box - corner, my + box);
              ctx.lineTo(mx + box, my + box);
              ctx.lineTo(mx + box, my + box - corner);
              ctx.stroke();
            }
          }
        }

        // Shards at this depth
        for (let i = 0; i < shards.length; i++) {
          const sh = shards[i];
          if (sh.level !== level) continue;

          const s = (sh.phase + clock * 0.032 / depth) % 1;
          let bx = 0;
          let by = 0;

          if (p.placement === "center") {
            const ang = s * Math.PI * 2 + level * 0.85;
            bx = width * 0.5 + Math.cos(ang) * width * (0.34 - level * 0.03);
            by = height * 0.5 + Math.sin(ang) * height * (0.34 - level * 0.03);
          } else if (p.placement === "left") {
            bx = width * (0.18 + level * 0.05) + Math.sin(s * Math.PI * 2 + level) * 45;
            by = s * height;
          } else if (p.placement === "right") {
            bx = width * (0.82 - level * 0.05) + Math.sin(s * Math.PI * 2 + level) * 45;
            by = s * height;
          } else {
            bx = (-0.1 + 1.2 * s) * width;
            const curve =
              slope[0] +
              (slope[1] - slope[0]) * s +
              0.12 * Math.sin(s * Math.PI * 2 * 0.8 - clock * 0.35 + level * 1.4);
            by = (0.5 - curve * 0.42) * height;
          }

          const bandWidth = (70 + level * 26) * (0.75 + 0.3 * Math.sin(s * Math.PI * 2 + level));
          bx += sh.lane * bandWidth * 0.35 + parallaxX;
          by += sh.lane * bandWidth + parallaxY;

          // Mouse repulsion / parting
          let fx = 0;
          let fy = 0;
          if (inside && p.mouseInteraction && !reducedMotion) {
            const dx = bx + sh.ox - pointerX;
            const dy = by + sh.oy - pointerY;
            const dist = Math.hypot(dx, dy);
            const radius = 140 / depth;
            if (dist < radius && dist > 0.1) {
              const push = ((radius - dist) / radius) * 180;
              fx += (dx / dist) * push;
              fy += (dy / dist) * push;
            }
          }

          // Hold to gather swirl
          if (isGathering && level <= 2) {
            sh.gather = Math.min(1, sh.gather + dt * 2.5);
            const orbit = sh.slotAngle + clock * 1.6;
            const gx = pointerX + Math.cos(orbit) * sh.slotRadius - bx;
            const gy = pointerY + Math.sin(orbit) * sh.slotRadius * 0.75 - by;
            fx += (gx - sh.ox) * 14 * sh.gather;
            fy += (gy - sh.oy) * 14 * sh.gather;
          } else {
            sh.gather = Math.max(0, sh.gather - dt * 3);
          }

          // Pulse ring hit
          for (const ring of rings) {
            const ringR = Math.max(0, ring.age - level * 0.06) * 520;
            const d = Math.hypot(bx + sh.ox - ring.x, by + sh.oy - ring.y);
            if (Math.abs(d - ringR) < 38) {
              sh.flash = Math.min(1, sh.flash + 0.5);
              sh.spin += 0.25;
            }
          }

          sh.vx = (sh.vx + (fx - 10 * sh.ox - 6 * sh.vx) * dt) * 0.96;
          sh.vy = (sh.vy + (fy - 10 * sh.oy - 6 * sh.vy) * dt) * 0.96;
          sh.ox += sh.vx * dt;
          sh.oy += sh.vy * dt;
          sh.flash *= Math.exp(-dt * 2.6);
          sh.spin *= Math.exp(-dt * 3.0);

          const x = bx + sh.ox;
          const y = by + sh.oy;
          if (x < -80 || x > width + 80 || y < -80 || y > height + 80) continue;

          const scale = (15 * p.shardSize * sh.size) / Math.pow(depth, 0.78);
          const rot =
            sh.tiltPhase +
            Math.sin(clock * sh.tiltSpeed + sh.phase * 8) * 0.45 +
            sh.spin;
          const cosR = Math.cos(rot);
          const sinR = Math.sin(rot);

          ctx.beginPath();
          for (let v = 0; v < sh.sides; v++) {
            const vx = sh.verts[v][0] * scale;
            const vy = sh.verts[v][1] * scale;
            const rx = x + vx * cosR - vy * sinR;
            const ry = y + vx * sinR + vy * cosR;
            if (v === 0) ctx.moveTo(rx, ry);
            else ctx.lineTo(rx, ry);
          }
          ctx.closePath();

          const rgb = mixRgb(baseRgb, accentRgb, sh.tint * 0.65);
          const baseAlpha = LEVEL_ALPHA[level] * 0.28 + sh.flash * 0.38;
          const rimAlpha = Math.min(1, LEVEL_ALPHA[level] * 0.62 + sh.flash * 0.5);

          ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${baseAlpha.toFixed(3)})`;
          ctx.fill();

          ctx.strokeStyle = `rgba(255, 255, 255, ${(rimAlpha * 0.48).toFixed(3)})`;
          ctx.lineWidth = level === 0 ? 1.15 : 0.75;
          ctx.stroke();
        }
      }

      // Soft edge vignette
      if (p.vignette > 0) {
        const grad = ctx.createRadialGradient(
          width * 0.5,
          height * 0.5,
          Math.min(width, height) * 0.28,
          width * 0.5,
          height * 0.5,
          Math.max(width, height) * 0.72
        );
        grad.addColorStop(0, "rgba(5, 5, 5, 0)");
        grad.addColorStop(1, `rgba(5, 5, 5, ${Math.min(0.95, p.vignette * 1.4).toFixed(2)})`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }
    };

    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      canvas.remove();
    };
  }, [count]);

  return (
    <div
      ref={containerRef}
      className={["aero-shards", className].filter(Boolean).join(" ")}
      style={style}
    />
  );
}
