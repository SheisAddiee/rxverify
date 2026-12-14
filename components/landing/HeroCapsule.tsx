"use client";

import { useEffect, useRef, useState } from "react";

interface FlakeSpec {
  id: number;
  points: string;
  tx: number;
  ty: number;
  rot: number;
  delayFrac: number;
}

// 24 polygon shards dispersing right and down as the dark shell cracks away
const FLAKES: FlakeSpec[] = [
  { id: 0, points: "340,145 385,132 398,175 352,188", tx: 140, ty: 55, rot: 26, delayFrac: 0.0 },
  { id: 1, points: "385,132 438,125 450,165 398,175", tx: 185, ty: 40, rot: -32, delayFrac: 0.04 },
  { id: 2, points: "438,125 492,130 486,172 450,165", tx: 225, ty: 72, rot: 41, delayFrac: 0.08 },
  { id: 3, points: "352,188 398,175 415,222 365,232", tx: 160, ty: 95, rot: -22, delayFrac: 0.1 },
  { id: 4, points: "398,175 450,165 468,214 415,222", tx: 205, ty: 112, rot: 35, delayFrac: 0.14 },
  { id: 5, points: "450,165 486,172 510,218 468,214", tx: 250, ty: 92, rot: -44, delayFrac: 0.18 },
  { id: 6, points: "365,232 415,222 428,270 374,282", tx: 175, ty: 145, rot: 29, delayFrac: 0.2 },
  { id: 7, points: "415,222 468,214 482,262 428,270", tx: 220, ty: 158, rot: -37, delayFrac: 0.24 },
  { id: 8, points: "468,214 510,218 522,266 482,262", tx: 270, ty: 138, rot: 48, delayFrac: 0.28 },
  { id: 9, points: "374,282 428,270 436,320 382,332", tx: 190, ty: 185, rot: -28, delayFrac: 0.3 },
  { id: 10, points: "428,270 482,262 492,315 436,320", tx: 245, ty: 198, rot: 33, delayFrac: 0.34 },
  { id: 11, points: "482,262 522,266 530,318 492,315", tx: 290, ty: 182, rot: -52, delayFrac: 0.38 },
  { id: 12, points: "382,332 436,320 444,370 388,382", tx: 210, ty: 228, rot: 24, delayFrac: 0.42 },
  { id: 13, points: "436,320 492,315 502,368 444,370", tx: 265, ty: 240, rot: -34, delayFrac: 0.46 },
  { id: 14, points: "492,315 530,318 536,370 502,368", tx: 310, ty: 225, rot: 45, delayFrac: 0.5 },
  { id: 15, points: "388,382 444,370 450,422 392,434", tx: 225, ty: 265, rot: -31, delayFrac: 0.54 },
  { id: 16, points: "444,370 502,368 508,424 450,422", tx: 280, ty: 278, rot: 39, delayFrac: 0.58 },
  { id: 17, points: "502,368 536,370 538,426 508,424", tx: 330, ty: 256, rot: -46, delayFrac: 0.62 },
  { id: 18, points: "392,434 450,422 454,475 394,484", tx: 235, ty: 305, rot: 27, delayFrac: 0.66 },
  { id: 19, points: "450,422 508,424 512,478 454,475", tx: 295, ty: 312, rot: -38, delayFrac: 0.7 },
  { id: 20, points: "394,484 454,475 456,530 396,538", tx: 240, ty: 342, rot: 34, delayFrac: 0.74 },
  { id: 21, points: "454,475 512,478 514,534 456,530", tx: 305, ty: 350, rot: -41, delayFrac: 0.78 },
  { id: 22, points: "396,538 456,530 454,585 398,592", tx: 255, ty: 380, rot: 29, delayFrac: 0.82 },
  { id: 23, points: "456,530 514,534 508,592 454,585", tx: 315, ty: 392, rot: -36, delayFrac: 0.86 },
];

const CRACK_PATHS = [
  "M355 150 L398 175 L415 222 L468 214 L492 268",
  "M385 132 L438 178 L428 270 L492 315 L508 424",
  "M365 232 L415 268 L382 332 L444 370 L450 475 L508 530",
  "M450 165 L482 238 L522 288 L496 368 L536 426",
  "M392 434 L454 452 L456 530 L508 588",
];

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

interface HeroCapsuleProps {
  active: boolean;
}

export function HeroCapsule({ active }: HeroCapsuleProps) {
  const videoUrl = (process.env.NEXT_PUBLIC_HERO_VIDEO_URL ?? "").trim();
  const [elapsedMs, setElapsedMs] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isCompact, setIsCompact] = useState(false);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReducedMotion(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 820px), (max-aspect-ratio: 3/4)");
    const onChange = () => setIsCompact(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (videoUrl || reducedMotion || !active) return;

    const CYCLE_MS = 10000;

    const tick = (now: number) => {
      if (document.hidden) {
        lastFrameRef.current = now;
        rafRef.current = requestAnimationFrame(tick);
        return;
      }

      if (lastFrameRef.current !== null) {
        const dt = Math.min(now - lastFrameRef.current, 100);
        setElapsedMs((prev) => (prev + dt) % CYCLE_MS);
      }
      lastFrameRef.current = now;
      rafRef.current = requestAnimationFrame(tick);
    };

    lastFrameRef.current = performance.now();
    rafRef.current = requestAnimationFrame(tick);

    const onVisibilityChange = () => {
      lastFrameRef.current = performance.now();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [active, reducedMotion, videoUrl]);

  if (videoUrl) {
    return (
      <div className="hero-bg">
        <video
          src={videoUrl}
          muted
          loop
          playsInline
          autoPlay={!reducedMotion}
          className="w-full h-full object-cover"
          aria-hidden="true"
        />
      </div>
    );
  }

  // Timeline in seconds (0..10)
  const sec = reducedMotion ? 9.0 : elapsedMs / 1000;

  // 0..8.8 push scale from 1.0 -> 1.06, 8.8..10 crossfade reset
  const pushScale = reducedMotion ? 1.02 : 1 + 0.06 * clamp01(sec / 8.8);
  const resetCrossfade = reducedMotion ? 0 : sec >= 8.8 ? clamp01((sec - 8.8) / 1.2) : 0;

  // 4.5..8.0 cracking & flaking
  const crackProgress = reducedMotion ? 0 : clamp01((sec - 4.3) / 1.4);
  const flakeGlobal = reducedMotion ? 1 : clamp01((sec - 4.8) / 3.0);
  const genuineReveal = reducedMotion ? 1 : clamp01((sec - 4.9) / 1.7);
  const darkShellOpacity = reducedMotion ? 0 : Math.max(1 - clamp01((sec - 5.1) / 1.8), resetCrossfade);

  // Sliding highlight band simulating long-axis rotation
  const bandShift = reducedMotion ? 24 : -48 + ((sec * 18) % 120);
  const capsuleTranslate = isCompact ? "translate(810, 495)" : "translate(930, 445)";
  const capsuleScale = isCompact ? pushScale * 0.72 : pushScale;

  return (
    <div className="hero-bg" aria-hidden="true">
      <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className="w-full h-full block">
        <defs>
          {/* Hex micro-texture for dark counterfeit shell */}
          <pattern id="hexShell" width="18" height="16" patternUnits="userSpaceOnUse">
            <path
              d="M4.5 0 L13.5 0 L18 8 L13.5 16 L4.5 16 L0 8 Z"
              fill="none"
              stroke="#7FE0B4"
              strokeWidth="0.6"
              strokeOpacity="0.16"
            />
          </pattern>

          {/* Soft glow filter for mint rim & cracks */}
          <filter id="mintRimGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="7" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Blur filter for background depth capsule */}
          <filter id="depthBlur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="12" />
          </filter>

          {/* Capsule clip path (centered at 440, 380, size 220 x 760) */}
          <clipPath id="mainCapsuleClip">
            <rect x="330" y="-120" width="220" height="1000" rx="110" />
          </clipPath>

          {/* Genuine capsule specular & shading */}
          <linearGradient id="pearlShade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#DCD7CC" />
            <stop offset="28%" stopColor="#F4F1EA" />
            <stop offset="56%" stopColor="#FFFFFF" />
            <stop offset="85%" stopColor="#E6E1D6" />
            <stop offset="100%" stopColor="#B8B3A8" />
          </linearGradient>

          <linearGradient id="brandHalfShade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#074432" />
            <stop offset="30%" stopColor="#0B6B4E" />
            <stop offset="56%" stopColor="#19936D" />
            <stop offset="85%" stopColor="#09563E" />
            <stop offset="100%" stopColor="#042E21" />
          </linearGradient>

          <linearGradient id="darkShellShade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#0A100E" />
            <stop offset="35%" stopColor="#111916" />
            <stop offset="72%" stopColor="#17241F" />
            <stop offset="100%" stopColor="#080D0B" />
          </linearGradient>
        </defs>

        {/* Secondary blurred capsule in background for depth */}
        <g transform="translate(1140, 310) rotate(-32) scale(0.55)" opacity="0.34" filter="url(#depthBlur)">
          <rect x="-85" y="-320" width="170" height="640" rx="85" fill="#10211B" />
          <path d="M-85,-235 L-85,235" stroke="#7FE0B4" strokeWidth="3" strokeOpacity="0.45" />
        </g>

        {/* Primary hero capsule group */}
        <g transform={`${capsuleTranslate} scale(${capsuleScale}) rotate(-32) translate(-440, -380)`}>
          {/* 1. Genuine capsule underneath (pearl #F4F1EA + brand green #0B6B4E) */}
          <g opacity={genuineReveal * (1 - resetCrossfade)}>
            <g clipPath="url(#mainCapsuleClip)">
              {/* Upper half: pearl */}
              <rect x="330" y="-120" width="220" height="515" fill="url(#pearlShade)" />
              {/* Lower half: brand green */}
              <rect x="330" y="385" width="220" height="495" fill="url(#brandHalfShade)" />
              {/* Capsule seam ridge */}
              <rect x="330" y="382" width="220" height="12" fill="#073B2B" opacity="0.28" />
              <rect x="330" y="379" width="220" height="3" fill="#FFFFFF" opacity="0.45" />
              {/* Sliding specular highlight band simulating slow rotation */}
              <rect x={372 + bandShift * 0.45} y="-110" width="34" height="980" rx="17" fill="#FFFFFF" opacity="0.32" />
            </g>
            {/* Subtle outer edge rim */}
            <rect
              x="330"
              y="-120"
              width="220"
              height="1000"
              rx="110"
              fill="none"
              stroke="#7FE0B4"
              strokeWidth="1.5"
              strokeOpacity="0.35"
            />
          </g>

          {/* 2. Dark counterfeit-looking shell */}
          <g opacity={darkShellOpacity}>
            <g clipPath="url(#mainCapsuleClip)">
              <rect x="330" y="-120" width="220" height="1000" fill="url(#darkShellShade)" />
              <rect x="330" y="-120" width="220" height="1000" fill="url(#hexShell)" />
              {/* Sliding subtle sheen on dark shell */}
              <rect x={365 + bandShift * 0.5} y="-120" width="42" height="1000" fill="#7FE0B4" opacity="0.06" />
              {/* Subtle center band */}
              <rect x="330" y="380" width="220" height="6" fill="#050908" opacity="0.7" />
            </g>

            {/* Strong mint rim light along upper-left edge */}
            <path
              d="M332,480 L332,-10 A108,108 0 0 1 440,-118 A108,108 0 0 1 515,-85"
              fill="none"
              stroke="#7FE0B4"
              strokeWidth="3.5"
              strokeLinecap="round"
              filter="url(#mintRimGlow)"
              opacity="0.88"
            />
          </g>

          {/* 3. Glowing mint crack paths (4.3s..6.6s) */}
          {!reducedMotion && crackProgress > 0 && resetCrossfade < 0.7 && (
            <g opacity={(1 - clamp01((sec - 6.8) / 1.1)) * (1 - resetCrossfade)} filter="url(#mintRimGlow)">
              {CRACK_PATHS.map((d, index) => {
                const localProgress = clamp01((crackProgress - index * 0.12) / 0.55);
                return (
                  <path
                    key={d}
                    d={d}
                    fill="none"
                    stroke="#7FE0B4"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    pathLength={1}
                    strokeDasharray="1"
                    strokeDashoffset={1 - localProgress}
                  />
                );
              })}
            </g>
          )}

          {/* 4. Polygon flakes flying outward & fading (4.8s..8.8s) */}
          {!reducedMotion && flakeGlobal > 0 && flakeGlobal < 1 && resetCrossfade < 0.5 && (
            <g>
              {FLAKES.map((flake) => {
                const localT = clamp01((flakeGlobal - flake.delayFrac * 0.45) / 0.55);
                const eased = easeOutCubic(localT);
                const flakeOpacity = localT < 0.15 ? localT / 0.15 : 1 - clamp01((localT - 0.35) / 0.65);
                if (flakeOpacity <= 0.01) return null;

                return (
                  <g
                    key={flake.id}
                    opacity={flakeOpacity * (1 - resetCrossfade)}
                    transform={`translate(${flake.tx * eased}, ${flake.ty * eased}) rotate(${flake.rot * eased}, 440, 340)`}
                  >
                    <polygon
                      points={flake.points}
                      fill="#111916"
                      stroke="#7FE0B4"
                      strokeWidth="1.2"
                      strokeOpacity="0.65"
                    />
                  </g>
                );
              })}
            </g>
          )}
        </g>
      </svg>
    </div>
  );
}
