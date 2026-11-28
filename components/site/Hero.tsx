"use client";

import { useMemo, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowDown } from "lucide-react";
import type { PortfolioContent } from "@/lib/content";
import { round } from "./primitives";
import { Landscape } from "./Scene";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const C = 260; // instrument centre
const NODES = [
  { x: 128, y: 344, label: "Signal", lx: -6, ly: 22 },
  { x: 182, y: 296 },
  { x: 220, y: 318 },
  { x: 262, y: 246, label: "Model", lx: -54, ly: -10 },
  { x: 318, y: 262 },
  { x: 348, y: 200, label: "Insight", lx: 12, ly: 18 },
  { x: 398, y: 150, label: "Product", lx: 14, ly: -10, dest: true },
  { x: 300, y: 168 },
  { x: 232, y: 190 },
];
const ROUTE = [0, 1, 2, 3, 4, 5, 6];
const SIDE: [number, number][] = [[3, 8], [8, 7], [7, 5]];

function polar(r: number, deg: number) {
  const a = (deg * Math.PI) / 180;
  return { x: round(C + r * Math.sin(a)), y: round(C - r * Math.cos(a)) };
}

function Instrument() {
  const ticks = useMemo(
    () =>
      Array.from({ length: 120 }, (_, i) => {
        const deg = i * 3;
        const major = deg % 30 === 0;
        const mid = !major && deg % 15 === 0;
        const a = polar(238, deg);
        const b = polar(major ? 224 : mid ? 229 : 233, deg);
        return { x1: a.x, y1: a.y, x2: b.x, y2: b.y, major, mid };
      }),
    [],
  );
  const degrees = useMemo(() => Array.from({ length: 12 }, (_, i) => ({ deg: i * 30, ...polar(210, i * 30) })), []);
  const route = ROUTE.map((i) => `${NODES[i].x},${NODES[i].y}`).join(" ");
  const dest = NODES[6];
  const bearing = round((Math.atan2(dest.x - C, C - dest.y) * 180) / Math.PI, 1);

  return (
    <svg viewBox="-20 -20 560 560" className="h-full w-full overflow-visible" role="img" aria-label="Navigation instrument: a route from signal to model to insight to product">
      <defs>
        <radialGradient id="dest-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f0b973" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#f0b973" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="dial" cx="50%" cy="50%" r="50%">
          <stop offset="60%" stopColor="#0b1629" stopOpacity="0" />
          <stop offset="100%" stopColor="#0b1629" stopOpacity="0.55" />
        </radialGradient>
      </defs>

      {/* Dial */}
      <circle cx={C} cy={C} r="244" fill="url(#dial)" />
      <g data-h="dial">
      <circle cx={C} cy={C} r="244" fill="none" stroke="rgb(242 235 221 / 0.1)" />
      <circle cx={C} cy={C} r="238" fill="none" stroke="rgb(242 235 221 / 0.16)" />
      {ticks.map((t, i) => (
        <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke={t.major ? "rgb(228 162 83 / 0.7)" : t.mid ? "rgb(242 235 221 / 0.3)" : "rgb(242 235 221 / 0.14)"} strokeWidth={t.major ? 1.2 : 0.7} />
      ))}
      {degrees.map((d) =>
        d.deg % 90 === 0 ? null : (
          <text key={d.deg} x={d.x} y={d.y + 3} textAnchor="middle" fontSize="8.5" fill="rgb(146 157 176 / 0.75)" fontFamily="var(--font-mono)">
            {String(d.deg).padStart(3, "0")}
          </text>
        ),
      )}
      </g>
      <circle cx={C} cy={C} r="196" fill="none" stroke="rgb(242 235 221 / 0.08)" />
      <circle cx={C} cy={C} r="150" fill="none" stroke="rgb(242 235 221 / 0.07)" strokeDasharray="1.5 5" />
      <circle cx={C} cy={C} r="92" fill="none" stroke="rgb(242 235 221 / 0.06)" />
      <line x1={C} y1={C - 196} x2={C} y2={C + 196} stroke="rgb(242 235 221 / 0.05)" />
      <line x1={C - 196} y1={C} x2={C + 196} y2={C} stroke="rgb(242 235 221 / 0.05)" />
      <line x1={C - 138} y1={C - 138} x2={C + 138} y2={C + 138} stroke="rgb(242 235 221 / 0.03)" />
      <line x1={C + 138} y1={C - 138} x2={C - 138} y2={C + 138} stroke="rgb(242 235 221 / 0.03)" />

      {/* Cardinal points */}
      {[
        { l: "N", ...polar(256, 0), c: "#e4a253" },
        { l: "E", ...polar(256, 90), c: "rgb(242 235 221 / 0.7)" },
        { l: "S", ...polar(256, 180), c: "rgb(242 235 221 / 0.7)" },
        { l: "W", ...polar(256, 270), c: "rgb(242 235 221 / 0.7)" },
      ].map((p) => (
        <text key={p.l} x={p.x} y={p.y + 4} textAnchor="middle" fontSize="12" fill={p.c} fontFamily="var(--font-display)" letterSpacing="1">
          {p.l}
        </text>
      ))}
      <path d={`M${C} ${C - 246} l-4 -7 h8 z`} fill="#e4a253" opacity="0.85" />

      <circle cx={C} cy={C} r="4" fill="#070f20" stroke="rgb(242 235 221 / 0.5)" />

      {/* Constellation */}
      {SIDE.map(([a, b], i) => (
        <line key={i} x1={NODES[a].x} y1={NODES[a].y} x2={NODES[b].x} y2={NODES[b].y} stroke="rgb(242 235 221 / 0.2)" strokeWidth="0.8" pathLength={1} className="draw-line" style={{ animationDelay: `${1400 + i * 150}ms` }} />
      ))}
      <polyline points={route} fill="none" stroke="rgb(228 162 83 / 0.38)" strokeWidth="1.1" pathLength={1} className="draw-line" style={{ animationDelay: "500ms" }} />
      {/* The travelling route: short amber dashes moving toward the destination */}
      <g className="enter" style={{ animationDelay: "2.2s" }}>
        <polyline points={route} fill="none" stroke="#f0b973" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="2 12" className="motion-safe:animate-[route_1.6s_linear_infinite]" />
      </g>

      {NODES.map((n, i) => (
        <g key={i} className="enter" style={{ animationDelay: `${400 + i * 90}ms` }}>
          {n.dest ? (
            <>
              <circle cx={n.x} cy={n.y} r="38" fill="url(#dest-halo)" />
              <circle cx={n.x} cy={n.y} r="10" fill="none" stroke="#f0b973" strokeOpacity="0.8" style={{ transformBox: "fill-box", transformOrigin: "center" }} className="motion-safe:animate-[ping-ring_3s_ease-out_infinite]" />
              <circle cx={n.x} cy={n.y} r="11" fill="none" stroke="rgb(240 185 115 / 0.55)" />
            </>
          ) : null}
          <circle cx={n.x} cy={n.y} r={n.dest ? 4.5 : n.label ? 3.2 : 2} fill={n.dest ? "#f0b973" : "#f2ebdd"} opacity={n.label ? 1 : 0.75} />
          {n.label ? (
            <text x={n.x + (n.lx ?? 10)} y={n.y + (n.ly ?? 16)} fontSize="9.5" letterSpacing="1.6" fill={n.dest ? "#f0b973" : "rgb(146 157 176 / 0.95)"} fontFamily="var(--font-mono)" style={{ textTransform: "uppercase" }}>
              {n.label}
            </text>
          ) : null}
        </g>
      ))}

      {/* Readout */}
      <text x={C} y={C + 120} textAnchor="middle" fontSize="8.5" letterSpacing="1.6" fill="rgb(146 157 176 / 0.7)" fontFamily="var(--font-mono)">
        BRG {String(Math.round((bearing + 360) % 360)).padStart(3, "0")}° · DEST PRODUCT
      </text>
    </svg>
  );
}

export function Hero({ content }: { content: PortfolioContent }) {
  const { profile } = content;
  const ref = useRef<HTMLElement>(null);

  const words = profile.headline.trim().split(/\s+/);
  const tail = words.length > 4 ? words.slice(-2).join(" ") : "";
  const head = tail ? words.slice(0, -2).join(" ") : profile.headline;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Arrival: the camp settles, then the name, then the invitation.
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        tl.from("[data-landscape]", { y: 70, autoAlpha: 0, duration: 1.8 }, 0)
          .from("[data-h='eyebrow']", { autoAlpha: 0, y: 16, duration: 0.8 }, 0.5)
          .from("[data-h='name'] .inline-block", { yPercent: 105, duration: 1.1, stagger: 0.08, ease: "expo.out" }, 0.6)
          .from("[data-h='line']", { autoAlpha: 0, y: 22, duration: 0.9, stagger: 0.1 }, 0.95)
          .from("[data-h='instrument-in']", { autoAlpha: 0, scale: 0.94, duration: 1.4 }, 0.4)
          .from("[data-h='start']", { autoAlpha: 0, y: 14, duration: 0.8 }, 1.35);

        // Leaving camp: layers separate at different speeds as the visitor scrolls away.
        const st = { trigger: ref.current, start: "top top", end: "bottom top", scrub: 0.6 };
        gsap.to("[data-layer='far']", { y: 110, ease: "none", scrollTrigger: st });
        gsap.to("[data-layer='mid']", { y: 70, ease: "none", scrollTrigger: st });
        gsap.to("[data-layer='glow']", { y: 30, autoAlpha: 0.4, ease: "none", scrollTrigger: st });
        gsap.to("[data-h='content']", { y: 120, autoAlpha: 0, ease: "none", scrollTrigger: { ...st, end: "70% top" } });
        gsap.to("[data-h='instrument']", { y: 60, autoAlpha: 0, ease: "none", scrollTrigger: { ...st, end: "70% top" } });
        gsap.to("[data-h='dial']", { rotation: -90, svgOrigin: "260 260", ease: "none", scrollTrigger: st });
      });
    },
    { scope: ref },
  );

  return (
    <section id="home" ref={ref} className="grain relative isolate flex min-h-[max(100svh,760px)] flex-col overflow-hidden">
      <div aria-hidden className="mono pointer-events-none absolute left-8 top-[46%] hidden origin-left -translate-y-1/2 rotate-90 text-mist-dim/70 xl:block">
        N 17°23′ · E 78°29′
      </div>
      <div aria-hidden className="mono pointer-events-none absolute right-8 top-[46%] hidden origin-right -rotate-90 text-mist-dim/70 xl:block">
        Expedition chart · Sheet 01
      </div>

      <div className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 items-center gap-10 px-5 pb-[clamp(9rem,26vh,15rem)] pt-24 max-sm:pt-36 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:gap-4">
        <div data-h="content">
          <p data-h="eyebrow" className="eyebrow flex flex-wrap items-center gap-x-3 gap-y-1">
            <span aria-hidden className="h-px w-7 bg-amber/70" />
            {profile.eyebrow}
          </p>
          <h1 data-h="name" className="display mt-6 overflow-hidden pb-2 text-[clamp(3.6rem,8.4vw,6.9rem)] leading-[0.92] text-ivory">
            {profile.name.split(" ").map((w, i, all) => (
              <span key={i}>
                <span className="inline-block">{w}</span>
                {i < all.length - 1 ? " " : null}
              </span>
            ))}
          </h1>
          <p data-h="line" className="display mt-5 max-w-[24ch] text-[clamp(1.5rem,2.5vw,2.1rem)] leading-[1.15] text-ivory-dim text-balance">
            {head} {tail ? <em className="text-amber-bright">{tail}</em> : null}
          </p>
          <ul data-h="line" className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2">
            {profile.positioning.map((p, i) => (
              <li key={p} className="flex items-center gap-4 text-sm text-ivory">
                {i > 0 ? <span aria-hidden className="h-3 w-px bg-line-strong max-sm:hidden" /> : null}
                {p}
              </li>
            ))}
          </ul>
          <p data-h="line" className="mt-4 max-w-[30rem] text-[0.98rem] leading-relaxed text-mist">
            {profile.description}
          </p>

          <a
            data-h="start"
            href="#about"
            className="group mt-10 inline-flex items-center gap-4 rounded-full border border-amber/50 bg-amber/[0.08] py-2 pl-6 pr-2 text-sm font-medium uppercase tracking-[0.16em] text-amber-bright shadow-[0_0_40px_-10px_rgb(228_162_83/0.5)] backdrop-blur-sm transition-[background-color,border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-amber hover:bg-amber/15"
          >
            {profile.primaryCtaLabel}
            <span className="grid size-9 place-items-center rounded-full bg-amber text-night transition-transform duration-300 group-hover:translate-y-0.5">
              <ArrowDown className="size-4" />
            </span>
          </a>
        </div>

        <div data-h="instrument" className="relative mx-auto aspect-square w-full max-w-[440px] max-lg:-order-1 max-lg:max-w-[280px] max-sm:hidden">
          <div data-h="instrument-in" className="h-full w-full">
            <Instrument />
          </div>
        </div>
      </div>

      <Landscape className="h-[clamp(200px,34vh,340px)]" />

      <div className="absolute inset-x-0 bottom-5 z-10 mx-auto flex max-w-7xl items-end justify-between px-5 sm:px-8">
        <p className="mono text-mist-dim">{profile.location ? `Basecamp · ${profile.location}` : "Basecamp"}</p>
        <p className="mono hidden text-mist-dim md:block">Night 01 · Clear skies</p>
      </div>
    </section>
  );
}
