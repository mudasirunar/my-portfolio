import React, { memo, useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform, useMotionValueEvent, type MotionValue } from "framer-motion";

const GIT_NODES = [
  { cx: 54, cy: 90, label: "main", at: 0.02 },
  { cx: 54, cy: 190, label: "init", at: 0.14 },
  { cx: 118, cy: 280, label: "feat/ui", at: 0.27 },
  { cx: 118, cy: 410, label: "sync", at: 0.42 },
  { cx: 54, cy: 500, label: "merge", at: 0.54 },
  { cx: 134, cy: 590, label: "feat/api", at: 0.68 },
  { cx: 134, cy: 690, label: "build", at: 0.81 },
  { cx: 54, cy: 780, label: "v2.0", at: 0.93 },
];

const CIRCUIT_PADS = [
  { cx: 226, cy: 110, tag: "0x01", at: 0.04 },
  { cx: 182, cy: 264, tag: "SDK", at: 0.22 },
  { cx: 182, cy: 370, tag: "API", at: 0.38 },
  { cx: 226, cy: 490, tag: "0x02", at: 0.55 },
  { cx: 166, cy: 550, tag: "DB", at: 0.67 },
  { cx: 166, cy: 660, tag: "SYNC", at: 0.82 },
  { cx: 226, cy: 790, tag: "EOF", at: 0.95 },
];

function ActiveGitNode({
  node,
  progress,
}: {
  node: (typeof GIT_NODES)[number];
  progress: MotionValue<number>;
}) {
  const ringScale = useTransform(progress, [node.at - 0.05, node.at, node.at + 0.05], [0.6, 1.35, 1]);
  const activeOpacity = useTransform(progress, [node.at - 0.04, node.at], [0.15, 0.95]);
  const labelOpacity = useTransform(progress, [node.at - 0.04, node.at], [0.28, 0.72]);

  return (
    <g>
      <motion.circle
        cx={node.cx}
        cy={node.cy}
        r="10"
        stroke="var(--primary)"
        strokeWidth="1.2"
        style={{
          scale: ringScale,
          opacity: activeOpacity,
          transformOrigin: `${node.cx}px ${node.cy}px`,
        }}
      />
      <circle
        cx={node.cx}
        cy={node.cy}
        r="5.5"
        className="fill-[#F8FAFC] dark:fill-[#090C12] stroke-slate-700/40 dark:stroke-slate-300/40"
        strokeWidth="1.8"
      />
      <motion.circle
        cx={node.cx}
        cy={node.cy}
        r="3"
        fill="var(--primary)"
        style={{ opacity: activeOpacity }}
      />
      <motion.text
        x={node.cx + 15}
        y={node.cy + 4}
        fill="currentColor"
        fontSize="11"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        style={{ opacity: labelOpacity }}
        className="font-medium"
      >
        {node.label}
      </motion.text>
    </g>
  );
}

function ActiveCircuitPad({
  pad,
  progress,
}: {
  pad: (typeof CIRCUIT_PADS)[number];
  progress: MotionValue<number>;
}) {
  const activeOpacity = useTransform(progress, [pad.at - 0.04, pad.at], [0.15, 0.95]);
  const labelOpacity = useTransform(progress, [pad.at - 0.04, pad.at], [0.28, 0.72]);

  return (
    <g>
      <motion.rect
        x={pad.cx - 8}
        y={pad.cy - 8}
        width="16"
        height="16"
        rx="4"
        stroke="var(--primary)"
        strokeWidth="1.2"
        style={{ opacity: activeOpacity }}
      />
      <rect
        x={pad.cx - 5}
        y={pad.cy - 5}
        width="10"
        height="10"
        rx="2.5"
        className="fill-[#F8FAFC] dark:fill-[#090C12] stroke-slate-700/40 dark:stroke-slate-300/40"
        strokeWidth="1.6"
      />
      <motion.rect
        x={pad.cx - 2.5}
        y={pad.cy - 2.5}
        width="5"
        height="5"
        rx="1.2"
        fill="var(--primary)"
        style={{ opacity: activeOpacity }}
      />
      <motion.text
        x={pad.cx - 15}
        y={pad.cy + 4}
        textAnchor="end"
        fill="currentColor"
        fontSize="11"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        style={{ opacity: labelOpacity }}
        className="font-medium"
      >
        {pad.tag}
      </motion.text>
    </g>
  );
}

export const SiteBackground = memo(function SiteBackground() {
  const { scrollYProgress } = useScroll();
  const [viewportTier, setViewportTier] = useState<"ssr" | "mobile" | "desktop">("ssr");
  const isMdRef = useRef(false);
  const hudLineRef = useRef<HTMLSpanElement | null>(null);
  const hudPctRef = useRef<HTMLSpanElement | null>(null);
  const hudStageRef = useRef<HTMLSpanElement | null>(null);
  const lastHudRef = useRef({ line: 1, pct: 0, stage: "INIT" });

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const syncViewport = () => {
      isMdRef.current = mq.matches;
      setViewportTier(mq.matches ? "desktop" : "mobile");
    };
    syncViewport();
    mq.addEventListener("change", syncViewport);
    return () => mq.removeEventListener("change", syncViewport);
  }, []);

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 95,
    damping: 26,
    mass: 0.35,
  });

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    // Telemetry HUD is hidden below md — skip work completely on phones, and update DOM refs directly on desktop (zero React re-renders!)
    if (!isMdRef.current) return;
    const clamped = Math.min(1, Math.max(0, latest));
    const pct = Math.round(clamped * 100);
    const line = Math.max(1, Math.round(clamped * 256));
    const stage =
      clamped < 0.2
        ? "INIT"
        : clamped < 0.42
        ? "ARCH"
        : clamped < 0.68
        ? "BUILD"
        : clamped < 0.88
        ? "SYNC"
        : "DEPLOY";

    const prev = lastHudRef.current;
    if (prev.line !== line && hudLineRef.current) {
      prev.line = line;
      hudLineRef.current.textContent = `LN ${String(line).padStart(3, "0")}`;
    }
    if (prev.pct !== pct && hudPctRef.current) {
      prev.pct = pct;
      hudPctRef.current.textContent = `${String(pct).padStart(3, "0")}%`;
    }
    if (prev.stage !== stage && hudStageRef.current) {
      prev.stage = stage;
      hudStageRef.current.textContent = stage;
    }
  });

  // Parallax & scroll-driven transforms (forward on scroll down, reverse on scroll up)
  const gridY = useTransform(smoothProgress, [0, 1], ["0px", "-120px"]);
  const centerY = useTransform(smoothProgress, [0, 1], ["24px", "-42px"]);
  const mobileTopY = useTransform(smoothProgress, [0, 1], ["24px", "-44px"]);
  const mobileBottomY = useTransform(smoothProgress, [0, 1], ["-32px", "40px"]);
  const mobileCodeRotate = useTransform(smoothProgress, [0, 1], [-12, 16]);
  const mobileBraceRotate = useTransform(smoothProgress, [0, 1], [14, -16]);
  const laptopTilt = useTransform(smoothProgress, [0, 0.5, 1], [-3, 2, -2]);
  const phoneShiftY = useTransform(smoothProgress, [0, 1], ["28px", "-36px"]);
  const phoneRotate = useTransform(smoothProgress, [0, 1], [6, -6]);
  const iconsOrbitRotate = useTransform(smoothProgress, [0, 1], [-14, 18]);

  // Scroll-drawn code lines inside the wireframe laptop & phone
  const codeLine1 = useTransform(smoothProgress, [0.02, 0.22], [0.2, 1]);
  const codeLine2 = useTransform(smoothProgress, [0.12, 0.36], [0.15, 1]);
  const codeLine3 = useTransform(smoothProgress, [0.24, 0.52], [0.1, 1]);
  const codeLine4 = useTransform(smoothProgress, [0.38, 0.68], [0.1, 1]);
  const codeLine5 = useTransform(smoothProgress, [0.54, 0.84], [0.1, 1]);
  const codeLine6 = useTransform(smoothProgress, [0.68, 0.96], [0.1, 1]);

  // Scroll-drawn Git branch lines (left rail)
  const mainBranchLength = useTransform(smoothProgress, [0, 1], [0.04, 1]);
  const featBranch1Length = useTransform(smoothProgress, [0.12, 0.56], [0, 1]);
  const featBranch2Length = useTransform(smoothProgress, [0.46, 0.92], [0, 1]);

  // Scroll-drawn circuit bus traces (right rail)
  const circuitMainLength = useTransform(smoothProgress, [0, 1], [0.05, 1]);
  const circuitBranch1Length = useTransform(smoothProgress, [0.16, 0.62], [0, 1]);
  const circuitBranch2Length = useTransform(smoothProgress, [0.5, 0.94], [0, 1]);

  // Traveling markers along rails
  const headY = useTransform(smoothProgress, [0, 1], [90, 810]);
  const signalY = useTransform(smoothProgress, [0, 1], [110, 790]);

  return (
    <div
      aria-hidden="true"
      style={{ contain: "strict", transform: "translateZ(0)" }}
      className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none bg-[#F8FAFC] dark:bg-[#090C12]"
    >
      {/* 1. Prominent Parallax Engineering Blueprint Grid */}
      <motion.div
        style={{ y: gridY, willChange: "transform" }}
        className="absolute -inset-y-32 inset-x-0"
      >
        <div
          className="w-full h-full dark:hidden"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(15, 23, 42, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(15, 23, 42, 0.08) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />
        <div
          className="w-full h-full hidden dark:block"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(148, 163, 184, 0.09) 1px, transparent 1px), linear-gradient(to bottom, rgba(148, 163, 184, 0.09) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />
      </motion.div>

      {/* 2. Parallax Monochrome Code Glyphs (Mobile & Desktop) */}
      <motion.div
        style={{ y: mobileTopY, rotate: mobileCodeRotate, willChange: "transform" }}
        className="absolute left-[12%] md:left-[14%] top-[10%] md:top-[14%] font-mono text-[56px] md:text-[96px] lg:text-[124px] font-bold tracking-tighter text-slate-900/[0.16] dark:text-white/[0.15]"
      >
        &lt;/&gt;
      </motion.div>
      <motion.div
        style={{ y: mobileBottomY, rotate: mobileBraceRotate, willChange: "transform" }}
        className="absolute right-[12%] md:right-[15%] top-[12%] md:top-[15%] font-mono text-[38px] md:text-[62px] lg:text-[74px] font-bold tracking-tighter text-slate-900/[0.15] dark:text-white/[0.14]"
      >
        =&gt;
      </motion.div>
      <motion.div
        style={{ y: mobileTopY, rotate: mobileBraceRotate, willChange: "transform" }}
        className="absolute left-[10%] md:left-[15%] bottom-[11%] md:bottom-[14%] font-mono text-[30px] md:text-[44px] lg:text-[52px] font-semibold tracking-tight text-slate-900/[0.15] dark:text-white/[0.14]"
      >
        async()
      </motion.div>
      <motion.div
        style={{ y: mobileBottomY, rotate: mobileCodeRotate, willChange: "transform" }}
        className="absolute right-[12%] md:right-[14%] bottom-[9%] md:bottom-[12%] font-mono text-[56px] md:text-[96px] lg:text-[124px] font-bold tracking-tighter text-slate-900/[0.16] dark:text-white/[0.15]"
      >
        &#123; &#125;
      </motion.div>

      {/* 3a. Desktop & Tablet Centerpiece (md+): Monochrome Wireframe Laptop + Mobile + Android / Flutter / Apple Icons */}
      {viewportTier !== "mobile" && (
      <motion.div
        style={{ y: centerY, willChange: "transform" }}
        className="hidden md:flex absolute inset-0 items-center justify-center"
      >
        <svg
          viewBox="0 0 920 620"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-[74vw] max-w-[820px] h-auto text-slate-900/[0.20] dark:text-slate-100/[0.19]"
        >
          {/* Orbiting Monochrome Platform Symbols (Android, Flutter, Apple) */}
          <motion.g style={{ rotate: iconsOrbitRotate, transformOrigin: "460px 310px" }}>
            {/* Subtle dashed blueprint connector ring */}
            <circle
              cx="460"
              cy="310"
              r="268"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="4 10"
              opacity="0.65"
            />

            {/* Top-Left: Monochrome Flutter Wireframe Emblem */}
            <g transform="translate(152, 82)">
              <circle cx="32" cy="32" r="32" stroke="currentColor" strokeWidth="1.2" opacity="0.65" />
              {/* Flutter geometric ribbon outline */}
              <path
                d="M35 12 L16 31 L22 37 L47 12 Z"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              <path
                d="M35 30 L25 40 L31 46 L47 30 Z"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              <path
                d="M31 46 L35 50 L47 50 L37 40"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
            </g>

            {/* Top-Right: Monochrome Android Wireframe Emblem */}
            <g transform="translate(704, 88)">
              <circle cx="32" cy="32" r="32" stroke="currentColor" strokeWidth="1.2" opacity="0.65" />
              {/* Android head dome + antennae + eyes */}
              <path
                d="M17 39 C17 29.5 23.7 23 32 23 C40.3 23 47 29.5 47 39 Z"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              <line x1="23" y1="25" x2="19" y2="18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
              <line x1="41" y1="25" x2="45" y2="18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
              <circle cx="26.5" cy="32" r="1.8" fill="currentColor" />
              <circle cx="37.5" cy="32" r="1.8" fill="currentColor" />
              <line x1="17" y1="43" x2="47" y2="43" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
            </g>

            {/* Bottom-Left: Monochrome Apple / iOS Wireframe Emblem */}
            <g transform="translate(148, 466)">
              <circle cx="32" cy="32" r="32" stroke="currentColor" strokeWidth="1.2" opacity="0.65" />
              <g transform="translate(14.5, 14) scale(1.45)">
                <path
                  d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83z"
                  stroke="currentColor"
                  strokeWidth="1.15"
                  strokeLinejoin="round"
                />
                <path
                  d="M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"
                  stroke="currentColor"
                  strokeWidth="1.15"
                  strokeLinejoin="round"
                />
              </g>
            </g>

            {/* Bottom-Right: Monochrome Code Brackets Node */}
            <g transform="translate(708, 464)">
              <circle cx="32" cy="32" r="32" stroke="currentColor" strokeWidth="1.2" opacity="0.65" />
              <path
                d="M24 24 L16 32 L24 40 M40 24 L48 32 L40 40 M35 21 L29 43"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          </motion.g>

          {/* Center Wireframe Laptop with Scroll-Drawn Code Lines */}
          <motion.g style={{ rotate: laptopTilt, transformOrigin: "430px 315px" }}>
            {/* Laptop Screen Outer Frame */}
            <rect
              x="215"
              y="165"
              width="430"
              height="268"
              rx="18"
              stroke="currentColor"
              strokeWidth="2"
            />
            {/* Inner Bezel */}
            <rect
              x="229"
              y="179"
              width="402"
              height="240"
              rx="10"
              stroke="currentColor"
              strokeWidth="1.1"
              opacity="0.7"
            />
            {/* Top Editor Bar */}
            <line x1="229" y1="205" x2="631" y2="205" stroke="currentColor" strokeWidth="1.1" opacity="0.6" />
            <circle cx="246" cy="192" r="3.5" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="259" cy="192" r="3.5" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="272" cy="192" r="3.5" stroke="currentColor" strokeWidth="1.2" />
            <rect x="360" y="187" width="140" height="10" rx="5" stroke="currentColor" strokeWidth="1" opacity="0.55" />

            {/* Left File Tree Sidebar inside IDE */}
            <line x1="304" y1="205" x2="304" y2="419" stroke="currentColor" strokeWidth="1.1" opacity="0.55" />
            <line x1="244" y1="228" x2="288" y2="228" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
            <line x1="252" y1="248" x2="290" y2="248" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" opacity="0.4" />
            <line x1="252" y1="268" x2="284" y2="268" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" opacity="0.4" />
            <line x1="244" y1="292" x2="288" y2="292" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
            <line x1="252" y1="312" x2="286" y2="312" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" opacity="0.4" />

            {/* Scroll-Drawn Animated Code Lines inside IDE */}
            <motion.path
              d="M326 232 L460 232"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              style={{ pathLength: codeLine1 }}
            />
            <motion.path
              d="M342 258 L548 258"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              style={{ pathLength: codeLine2 }}
            />
            <motion.path
              d="M358 284 L510 284"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              style={{ pathLength: codeLine3 }}
            />
            <motion.path
              d="M358 310 L578 310"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              style={{ pathLength: codeLine4 }}
            />
            <motion.path
              d="M342 336 L486 336"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              style={{ pathLength: codeLine5 }}
            />
            <motion.path
              d="M326 362 L440 362"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              style={{ pathLength: codeLine6 }}
            />

            {/* Terminal Strip at Bottom of IDE */}
            <line x1="304" y1="384" x2="631" y2="384" stroke="currentColor" strokeWidth="1" opacity="0.5" />
            <text
              x="324"
              y="405"
              fill="currentColor"
              fontSize="11"
              fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
              opacity="0.7"
            >
              $ flutter build release --dart-define=ENV=prod
            </text>

            {/* Laptop Base Deck */}
            <path
              d="M172 433 L688 433 L668 452 C664 456 658 458 652 458 L208 458 C202 458 196 456 192 452 Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <line x1="392" y1="441" x2="468" y2="441" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
          </motion.g>

          {/* Overlapping Wireframe Smartphone (Parallax + Gentle Scroll Rotation) */}
          <motion.g
            style={{ y: phoneShiftY, rotate: phoneRotate, transformOrigin: "640px 350px" }}
          >
            <rect
              x="578"
              y="224"
              width="128"
              height="248"
              rx="24"
              className="fill-[#F8FAFC]/85 dark:fill-[#090C12]/85"
              stroke="currentColor"
              strokeWidth="2"
            />
            {/* Dynamic Island / Speaker */}
            <rect x="622" y="236" width="40" height="8" rx="4" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
            {/* Mobile App Wireframe UI Blocks */}
            <rect x="594" y="258" width="96" height="58" rx="10" stroke="currentColor" strokeWidth="1.3" opacity="0.75" />
            <motion.path
              d="M604 298 L624 282 L642 292 L662 272 L680 280"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ pathLength: codeLine3 }}
            />
            <rect x="594" y="328" width="44" height="44" rx="9" stroke="currentColor" strokeWidth="1.2" opacity="0.65" />
            <rect x="646" y="328" width="44" height="44" rx="9" stroke="currentColor" strokeWidth="1.2" opacity="0.65" />
            <rect x="594" y="384" width="96" height="22" rx="7" stroke="currentColor" strokeWidth="1.2" opacity="0.65" />
            <rect x="594" y="416" width="96" height="22" rx="7" stroke="currentColor" strokeWidth="1.2" opacity="0.55" />
            {/* Home Indicator */}
            <line x1="622" y1="458" x2="662" y2="458" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
          </motion.g>
        </svg>
      </motion.div>
      )}

      {/* 3b. Mobile Centerpiece (< md): Scaled-Up Wireframe Smartphone (No Laptop) + Orbiting Platform Icons */}
      {viewportTier !== "desktop" && (
      <motion.div
        style={{ y: centerY, willChange: "transform" }}
        className="flex md:hidden absolute inset-0 items-center justify-center"
      >
        <svg
          viewBox="0 0 420 580"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-[88vw] max-w-[390px] h-auto text-slate-900/[0.19] dark:text-slate-100/[0.18]"
        >
          {/* Orbiting Monochrome Platform Emblems (Flutter, Android, Apple, Code) */}
          <motion.g style={{ rotate: iconsOrbitRotate, transformOrigin: "210px 290px" }}>
            <circle cx="210" cy="290" r="185" stroke="currentColor" strokeWidth="1.1" strokeDasharray="4 10" opacity="0.6" />
            {/* Top-Left: Flutter */}
            <g transform="translate(56, 128)">
              <circle cx="24" cy="24" r="24" stroke="currentColor" strokeWidth="1.2" opacity="0.65" />
              <path d="M26 10 L12 24 L16 28 L35 10 Z M26 23 L19 30 L23 34 L35 23 Z M23 34 L26 37 L35 37 L28 30" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
            </g>
            {/* Top-Right: Android */}
            <g transform="translate(316, 128)">
              <circle cx="24" cy="24" r="24" stroke="currentColor" strokeWidth="1.2" opacity="0.65" />
              <path d="M12 29 C12 21.5 17.3 16.5 24 16.5 C30.7 16.5 36 21.5 36 29 Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
              <line x1="17" y1="18" x2="14" y2="13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="31" y1="18" x2="34" y2="13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="19.5" cy="24" r="1.5" fill="currentColor" />
              <circle cx="28.5" cy="24" r="1.5" fill="currentColor" />
            </g>
            {/* Bottom-Left: Apple */}
            <g transform="translate(56, 404)">
              <circle cx="24" cy="24" r="24" stroke="currentColor" strokeWidth="1.2" opacity="0.65" />
              <g transform="translate(10.8, 10.5) scale(1.1)">
                <path
                  d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83z"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinejoin="round"
                />
                <path
                  d="M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinejoin="round"
                />
              </g>
            </g>
            {/* Bottom-Right: Code Brackets */}
            <g transform="translate(316, 404)">
              <circle cx="24" cy="24" r="24" stroke="currentColor" strokeWidth="1.2" opacity="0.65" />
              <path d="M18 18 L12 24 L18 30 M30 18 L36 24 L30 30 M26 16 L22 32" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </motion.g>

          {/* Large Centered Wireframe Smartphone */}
          <motion.g style={{ rotate: laptopTilt, transformOrigin: "210px 290px" }}>
            <rect
              x="110"
              y="98"
              width="200"
              height="384"
              rx="34"
              stroke="currentColor"
              strokeWidth="2.2"
            />
            <rect
              x="122"
              y="112"
              width="176"
              height="356"
              rx="24"
              stroke="currentColor"
              strokeWidth="1.1"
              opacity="0.6"
            />
            {/* Dynamic Island */}
            <rect x="178" y="122" width="64" height="10" rx="5" stroke="currentColor" strokeWidth="1.3" opacity="0.7" />

            {/* Top Sparkline Card */}
            <rect x="136" y="148" width="148" height="84" rx="14" stroke="currentColor" strokeWidth="1.4" opacity="0.75" />
            <motion.path
              d="M150 208 L180 184 L206 198 L238 168 L270 182"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ pathLength: codeLine2 }}
            />

            {/* Scroll-Drawn Code Lines */}
            <motion.path d="M140 256 L248 256" stroke="currentColor" strokeWidth="4" strokeLinecap="round" style={{ pathLength: codeLine1 }} />
            <motion.path d="M152 280 L276 280" stroke="currentColor" strokeWidth="4" strokeLinecap="round" style={{ pathLength: codeLine3 }} />
            <motion.path d="M152 304 L236 304" stroke="currentColor" strokeWidth="4" strokeLinecap="round" style={{ pathLength: codeLine4 }} />

            {/* Two Mini Bento Cards */}
            <rect x="136" y="326" width="68" height="60" rx="12" stroke="currentColor" strokeWidth="1.3" opacity="0.65" />
            <rect x="216" y="326" width="68" height="60" rx="12" stroke="currentColor" strokeWidth="1.3" opacity="0.65" />

            {/* Bottom Action Pill */}
            <rect x="136" y="402" width="148" height="32" rx="10" stroke="currentColor" strokeWidth="1.3" opacity="0.7" />
            <motion.path d="M168 418 L252 418" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" style={{ pathLength: codeLine6 }} />

            {/* Home Indicator */}
            <line x1="178" y1="454" x2="242" y2="454" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" opacity="0.65" />
          </motion.g>
        </svg>
      </motion.div>
      )}

      {/* 4. Left Schematic: Scroll-Driven Git Commit & Branch Graph (Responsive on Mobile & Desktop) */}
      <svg
        viewBox="0 0 260 900"
        preserveAspectRatio="xMinYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute left-0 top-0 h-full w-[115px] sm:w-[190px] md:w-[220px] lg:w-[270px] opacity-65 sm:opacity-100 text-slate-800 dark:text-slate-200"
      >
        <path
          d="M54 90 L54 810"
          stroke="currentColor"
          strokeWidth="1.5"
          className="opacity-[0.15]"
        />
        <path
          d="M54 190 C54 235, 118 235, 118 280 L118 410 C118 455, 54 455, 54 500"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="4 6"
          className="opacity-[0.15]"
        />
        <path
          d="M54 500 C54 545, 134 545, 134 590 L134 690 C134 735, 54 735, 54 780"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="4 6"
          className="opacity-[0.15]"
        />

        {/* Active Scroll-Drawn Git Branches */}
        <motion.path
          d="M54 90 L54 810"
          stroke="var(--primary)"
          strokeWidth="2.4"
          strokeLinecap="round"
          style={{ pathLength: mainBranchLength }}
          className="opacity-[0.6] dark:opacity-[0.7]"
        />
        <motion.path
          d="M54 190 C54 235, 118 235, 118 280 L118 410 C118 455, 54 455, 54 500"
          stroke="var(--primary)"
          strokeWidth="2"
          strokeLinecap="round"
          style={{ pathLength: featBranch1Length }}
          className="opacity-[0.5] dark:opacity-[0.6]"
        />
        <motion.path
          d="M54 500 C54 545, 134 545, 134 590 L134 690 C134 735, 54 735, 54 780"
          stroke="var(--primary)"
          strokeWidth="2"
          strokeLinecap="round"
          style={{ pathLength: featBranch2Length }}
          className="opacity-[0.5] dark:opacity-[0.6]"
        />

        {GIT_NODES.map((node) => (
          <ActiveGitNode key={node.label} node={node} progress={smoothProgress} />
        ))}

        {/* Live Scrolling HEAD Marker */}
        <motion.g style={{ y: headY }}>
          <circle cx="54" cy="0" r="11" stroke="var(--primary)" strokeWidth="1.5" className="opacity-[0.4]" />
          <circle cx="54" cy="0" r="4.5" fill="var(--primary)" className="opacity-[0.95]" />
        </motion.g>
      </svg>

      {/* 5. Right Schematic: Scroll-Driven System Architecture Circuit (Responsive on Mobile & Desktop) */}
      <svg
        viewBox="0 0 280 900"
        preserveAspectRatio="xMaxYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute right-0 top-0 h-full w-[115px] sm:w-[190px] md:w-[220px] lg:w-[270px] opacity-65 sm:opacity-100 text-slate-800 dark:text-slate-200"
      >
        <path
          d="M226 110 L226 790"
          stroke="currentColor"
          strokeWidth="1.5"
          className="opacity-[0.15]"
        />
        <path
          d="M226 220 L182 264 L182 370 L226 414"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="4 6"
          className="opacity-[0.15]"
        />
        <path
          d="M226 490 L166 550 L166 660 L226 720"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="4 6"
          className="opacity-[0.15]"
        />

        {/* Active Scroll-Drawn Circuit Traces */}
        <motion.path
          d="M226 110 L226 790"
          stroke="var(--primary)"
          strokeWidth="2.4"
          strokeLinecap="round"
          style={{ pathLength: circuitMainLength }}
          className="opacity-[0.6] dark:opacity-[0.7]"
        />
        <motion.path
          d="M226 220 L182 264 L182 370 L226 414"
          stroke="var(--primary)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ pathLength: circuitBranch1Length }}
          className="opacity-[0.5] dark:opacity-[0.6]"
        />
        <motion.path
          d="M226 490 L166 550 L166 660 L226 720"
          stroke="var(--primary)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ pathLength: circuitBranch2Length }}
          className="opacity-[0.5] dark:opacity-[0.6]"
        />

        {CIRCUIT_PADS.map((pad) => (
          <ActiveCircuitPad key={pad.tag} pad={pad} progress={smoothProgress} />
        ))}

        {/* Live Signal Pulse */}
        <motion.g style={{ y: signalY }}>
          <rect
            x="218"
            y="-8"
            width="16"
            height="16"
            rx="4"
            stroke="var(--primary)"
            strokeWidth="1.5"
            className="opacity-[0.4]"
          />
          <rect x="222" y="-4" width="8" height="8" rx="2" fill="var(--primary)" className="opacity-[0.95]" />
        </motion.g>
      </svg>

      {/* 7. Live Scroll-Linked Developer Telemetry Corner HUD (Desktop & Tablet) */}
      <div className="hidden md:flex fixed bottom-5 left-5 items-center gap-2 font-mono text-[11px] tracking-wider text-slate-700/60 dark:text-slate-300/55">
        <span className="w-1.5 h-1.5 rounded-full bg-primary/80" />
        <span ref={hudLineRef}>LN 001</span>
        <span className="opacity-40">|</span>
        <span ref={hudPctRef}>000%</span>
      </div>

      <div className="hidden md:flex fixed bottom-5 right-5 items-center gap-2 font-mono text-[11px] tracking-wider text-slate-700/60 dark:text-slate-300/55">
        <span className="opacity-50">STAGE:</span>
        <span ref={hudStageRef} className="text-primary font-semibold">INIT</span>
      </div>
    </div>
  );
});
