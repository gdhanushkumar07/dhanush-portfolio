"use client";

import { useEffect, useMemo, useRef } from "react";
import { ArrowDown, ArrowRight, Download, MapPin } from "lucide-react";
import type { PortfolioContent } from "@/lib/content";
import { round, seeded } from "./primitives";

export function Starfield({ seed = "sky", count = 110, className = "" }: { seed?: string; count?: number; className?: string }) {
  const stars = useMemo(() => {
    const r = seeded(seed);
    return Array.from({ length: count }, () => ({
      x: round(r() * 100),
      y: round(r() * 100),
      s: round(r() < 0.9 ? 0.6 + r() * 0.8 : 1.4 + r() * 0.9),
      o: round(0.15 + r() * 0.55),
      d: round(r() * 6),
      t: r() < 0.25,
    }));
  }, [seed, count]);
  return (
    <svg aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} preserveAspectRatio="none">
      {stars.map((s, i) => (
        <circle
          key={i}
          cx={`${s.x}%`}
          cy={`${s.y}%`}
          r={s.s}
          fill="#ede6d8"
          opacity={s.o}
          className={s.t ? "animate-twinkle" : undefined}
          style={s.t ? { animationDelay: `${s.d}s` } : undefined}
        />
      ))}
    </svg>
  );
}

const NODES = [
  { x: 118, y: 352, label: "signal" },
  { x: 176, y: 300 },
  { x: 214, y: 326 },
  { x: 262, y: 246, label: "model" },
  { x: 318, y: 262 },
  { x: 350, y: 196, label: "insight" },
  { x: 404, y: 152, label: "product", bright: true },
  { x: 300, y: 160 },
  { x: 230, y: 188 },
];
const EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [3, 8], [8, 7], [7, 5],
];

function StarChart() {
  const ticks = useMemo(
    () =>
      Array.from({ length: 72 }, (_, i) => {
        const a = (i * 5 * Math.PI) / 180;
        const major = i % 6 === 0;
        const r1 = 236;
        const r2 = major ? 222 : 230;
        return { x1: round(260 + r1 * Math.sin(a)), y1: round(260 - r1 * Math.cos(a)), x2: round(260 + r2 * Math.sin(a)), y2: round(260 - r2 * Math.cos(a)), major };
      }),
    [],
  );

  return (
    <svg viewBox="0 0 520 520" className="h-full w-full overflow-visible" role="img" aria-label="Star chart: a constellation tracing a path from signal to model to insight to product">
      <defs>
        <radialGradient id="halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ecb877" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#ecb877" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Compass rings */}
      <g className="origin-center [animation:spin-slow_240s_linear_infinite]" style={{ transformBox: "view-box" }}>
        <circle cx="260" cy="260" r="236" fill="none" stroke="rgb(237 230 216 / 0.14)" />
        {ticks.map((t, i) => (
          <line key={i} {...t} stroke={t.major ? "rgb(221 161 94 / 0.55)" : "rgb(237 230 216 / 0.16)"} strokeWidth={t.major ? 1.2 : 0.8} />
        ))}
      </g>
      <circle cx="260" cy="260" r="176" fill="none" stroke="rgb(237 230 216 / 0.08)" strokeDasharray="2 6" />
      <circle cx="260" cy="260" r="96" fill="none" stroke="rgb(237 230 216 / 0.06)" />
      <line x1="260" y1="12" x2="260" y2="508" stroke="rgb(237 230 216 / 0.05)" />
      <line x1="12" y1="260" x2="508" y2="260" stroke="rgb(237 230 216 / 0.05)" />
      {[
        ["N", 260, 8],
        ["E", 514, 264],
        ["S", 260, 522],
        ["W", 4, 264],
      ].map(([l, x, y]) => (
        <text key={l as string} x={x as number} y={y as number} textAnchor="middle" fontSize="10" letterSpacing="2" fill="rgb(143 154 174 / 0.8)" fontFamily="var(--font-sans)">
          {l}
        </text>
      ))}

      {/* Constellation */}
      <g>
        {EDGES.map(([a, b], i) => (
          <line
            key={i}
            x1={NODES[a].x}
            y1={NODES[a].y}
            x2={NODES[b].x}
            y2={NODES[b].y}
            pathLength={1}
            className="draw-line"
            style={{ animationDelay: `${600 + i * 140}ms` }}
            stroke={i < 6 ? "rgb(221 161 94 / 0.6)" : "rgb(237 230 216 / 0.22)"}
            strokeWidth={i < 6 ? 1.1 : 0.8}
          />
        ))}
        {NODES.map((n, i) => (
          <g key={i} className="enter" style={{ animationDelay: `${400 + i * 90}ms` }}>
            {n.bright ? <circle cx={n.x} cy={n.y} r="34" fill="url(#halo)" /> : null}
            <circle cx={n.x} cy={n.y} r={n.bright ? 4.5 : n.label ? 3.2 : 2.2} fill={n.bright ? "#ecb877" : "#ede6d8"} />
            {n.bright ? <circle cx={n.x} cy={n.y} r="11" fill="none" stroke="rgb(236 184 119 / 0.5)" /> : null}
            {n.label ? (
              <text x={n.x + 10} y={n.y + 18} fontSize="10" letterSpacing="2.2" fill={n.bright ? "#ecb877" : "rgb(143 154 174 / 0.9)"} fontFamily="var(--font-sans)" style={{ textTransform: "uppercase" }}>
                {n.label}
              </text>
            ) : null}
          </g>
        ))}
      </g>
    </svg>
  );
}

export function Hero({ content }: { content: PortfolioContent }) {
  const { profile, resume } = content;
  const ref = useRef<HTMLElement>(null);

  // Gentle pointer parallax on the chart, desktop only, off for reduced motion.
  useEffect(() => {
    const el = ref.current;
    if (!el || !matchMedia("(pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = el.getBoundingClientRect();
        el.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
        el.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
      });
    };
    el.addEventListener("pointermove", onMove);
    return () => {
      el.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Split the headline so its closing words get the accent treatment.
  const words = profile.headline.trim().split(/\s+/);
  const tail = words.length > 4 ? words.slice(-2).join(" ") : "";
  const head = tail ? words.slice(0, -2).join(" ") : profile.headline;

  return (
    <section id="home" ref={ref} className="grain relative isolate flex min-h-[100svh] items-center overflow-hidden pt-24 pb-16">
      <Starfield className="-z-10" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-[radial-gradient(60%_80%_at_70%_100%,rgb(184_116_61/0.12),transparent_70%)]" />

      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:gap-6">
        <div className="relative z-10">
          <p className="eyebrow enter" style={{ animationDelay: "80ms" }}>
            {profile.eyebrow}
          </p>
          <h1 className="display enter mt-6 text-[clamp(3.6rem,11vw,8.4rem)] text-ivory" style={{ animationDelay: "160ms" }}>
            {profile.name}
          </h1>
          <p className="display enter mt-6 max-w-[22ch] text-[clamp(1.6rem,3.2vw,2.4rem)] leading-[1.15] text-ivory-dim text-balance" style={{ animationDelay: "260ms" }}>
            {head} {tail ? <em className="text-amber-bright">{tail}</em> : null}
          </p>

          <ul className="enter mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-ivory" style={{ animationDelay: "360ms" }}>
            {profile.positioning.map((p, i) => (
              <li key={p} className="flex items-center gap-3">
                {i > 0 ? <span aria-hidden className="size-1 rounded-full bg-amber/70" /> : null}
                {p}
              </li>
            ))}
          </ul>

          <p className="enter mt-5 max-w-xl leading-relaxed text-mist text-pretty" style={{ animationDelay: "440ms" }}>
            {profile.description}
          </p>

          <div className="enter mt-10 flex flex-wrap gap-3" style={{ animationDelay: "540ms" }}>
            <a
              href="#projects"
              className="group inline-flex items-center gap-2 rounded-full bg-amber px-6 py-3.5 text-sm font-medium text-night transition-colors hover:bg-amber-bright"
            >
              {profile.primaryCtaLabel}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </a>
            <a
              href={resume.url}
              download={resume.downloadName}
              className="group inline-flex items-center gap-2 rounded-full border border-line-strong px-6 py-3.5 text-sm font-medium text-ivory transition-colors hover:border-amber/70 hover:text-amber-bright"
            >
              <Download className="size-4" />
              {profile.secondaryCtaLabel}
            </a>
          </div>

          {profile.location ? (
            <p className="enter mt-12 flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-mist-dim" style={{ animationDelay: "640ms" }}>
              <MapPin className="size-3.5" /> {profile.location}
            </p>
          ) : null}
        </div>

        <div
          className="enter relative mx-auto aspect-square w-full max-w-[520px] max-lg:-order-1 max-lg:max-w-[320px] max-lg:opacity-80 max-sm:hidden"
          style={{ animationDelay: "200ms" }}
        >
          <div className="h-full w-full transition-transform duration-500 ease-out [transform:translate3d(calc(var(--px,0)*-14px),calc(var(--py,0)*-14px),0)]">
            <StarChart />
          </div>
        </div>
      </div>

      <a
        href="#about"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[0.65rem] uppercase tracking-[0.25em] text-mist-dim transition-colors hover:text-ivory md:flex"
      >
        Scroll
        <ArrowDown className="size-3.5 animate-bounce [animation-duration:2.4s]" />
      </a>
    </section>
  );
}
