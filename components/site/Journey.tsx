"use client";

import { useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, Award, BadgeCheck, Download, Send, X } from "lucide-react";
import type { PortfolioContent, Project } from "@/lib/content";
import { ContactForm, CopyEmail } from "./Contact";
import { CaseStudy } from "./CaseStudy";
import { ProjectCover } from "./ProjectCover";
import { Landscape } from "./Scene";
import { GithubIcon, LinkedinIcon, round, seeded } from "./primitives";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/* =========================================================================
 * Waypoints and the route
 * ====================================================================== */

type Kind = "camp" | "stop" | "discovery" | "beacon";
interface Waypoint {
  key: string;
  label: string;
  kind: Kind;
  x: number;
  y: number;
}

const MAP_W = 420;
const MAP_H = 900;

function buildWaypoints(discoveries: Project[]): Waypoint[] {
  const base: Omit<Waypoint, "x" | "y">[] = [
    { key: "basecamp", label: "Basecamp", kind: "camp" },
    { key: "explorer", label: "The Explorer", kind: "stop" },
    { key: "toolkit", label: "The Toolkit", kind: "stop" },
    ...discoveries.map((p) => ({ key: p.id, label: p.title, kind: "discovery" as const })),
    { key: "milestones", label: "The Milestones", kind: "stop" },
    { key: "destination", label: "Destination", kind: "beacon" },
  ];
  const r = seeded("route");
  const n = base.length;
  return base.map((w, i) => ({
    ...w,
    // climb from the bottom of the sheet to the summit, zig-zagging
    y: round(MAP_H - 70 - (i / (n - 1)) * (MAP_H - 150)),
    x: round(i === 0 ? 120 : i === n - 1 ? 250 : (i % 2 ? 300 : 116) + (r() - 0.5) * 40),
  }));
}

/** Catmull-Rom through the waypoints, one cubic segment per leg. */
function segments(w: Waypoint[]) {
  const P = (i: number) => w[Math.max(0, Math.min(w.length - 1, i))];
  return w.slice(0, -1).map((a, i) => {
    const b = P(i + 1);
    const p0 = P(i - 1);
    const p3 = P(i + 2);
    const c1 = { x: round(a.x + (b.x - p0.x) / 6), y: round(a.y + (b.y - p0.y) / 6) };
    const c2 = { x: round(b.x - (p3.x - a.x) / 6), y: round(b.y - (p3.y - a.y) / 6) };
    return `M${a.x} ${a.y} C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${b.x} ${b.y}`;
  });
}

/* =========================================================================
 * The expedition map (desktop, sticky)
 * ====================================================================== */

function Contours() {
  const rings = useMemo(() => {
    const r = seeded("contours");
    const centers = [
      { x: 250, y: 90, n: 6 },
      { x: 330, y: 470, n: 4 },
      { x: 80, y: 300, n: 4 },
      { x: 360, y: 760, n: 3 },
    ];
    const out: string[] = [];
    for (const c of centers) {
      const phase = r() * 6;
      for (let k = 1; k <= c.n; k++) {
        const rad = 14 + k * 17;
        let d = "";
        for (let a = 0; a <= 36; a++) {
          const t = (a / 36) * Math.PI * 2;
          const wob = 1 + 0.13 * Math.sin(t * 3 + phase + k * 0.4) + 0.06 * Math.sin(t * 5 + phase);
          d += `${a ? "L" : "M"}${round(c.x + Math.cos(t) * rad * 1.25 * wob)} ${round(c.y + Math.sin(t) * rad * wob)} `;
        }
        out.push(d + "Z");
      }
    }
    return out;
  }, []);
  return (
    <g fill="none" stroke="rgb(242 235 221 / 0.06)">
      {rings.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </g>
  );
}

function MapGlyphs() {
  const trees = useMemo(() => {
    const r = seeded("glyphs");
    return Array.from({ length: 26 }, () => ({ x: round(20 + r() * 380), y: round(560 + r() * 320) }));
  }, []);
  return (
    <g>
      {trees.map((t, i) => (
        <path key={i} d={`M${t.x} ${t.y - 6} L${t.x + 3.5} ${t.y} L${t.x - 3.5} ${t.y} Z`} fill="rgb(242 235 221 / 0.1)" />
      ))}
      {/* river */}
      <path d="M-10 640 C 80 610 120 680 210 650 S 340 590 430 620" fill="none" stroke="rgb(120 150 210 / 0.18)" strokeWidth="1.2" strokeDasharray="1 4" />
      {/* summit ridge */}
      <path d="M150 128 L196 70 L222 96 L250 52 L300 112 L330 88 L370 132" fill="none" stroke="rgb(242 235 221 / 0.14)" />
    </g>
  );
}

function WaypointGlyph({ w, i }: { w: Waypoint; i: number }) {
  const right = w.x < MAP_W / 2;
  return (
    <g data-wp={i} data-state="ahead" className="group/wp">
      {w.kind === "discovery" ? (
        <g transform={`translate(${w.x} ${w.y}) rotate(45)`}>
          <rect x="-7" y="-7" width="14" height="14" fill="#070f20" className="stroke-ivory/30 transition-[stroke] duration-500 group-data-[state=reached]/wp:stroke-amber group-data-[state=current]/wp:stroke-amber-bright" />
          <rect x="-2.5" y="-2.5" width="5" height="5" className="fill-ivory/20 transition-[fill] duration-500 group-data-[state=reached]/wp:fill-amber group-data-[state=current]/wp:fill-amber-bright" />
        </g>
      ) : w.kind === "beacon" ? (
        <g transform={`translate(${w.x} ${w.y})`}>
          <circle r="16" className="fill-amber/0 transition-[fill] duration-700 group-data-[state=current]/wp:fill-amber/15" />
          <path d="M0 -10 L2.6 -2.6 L10 0 L2.6 2.6 L0 10 L-2.6 2.6 L-10 0 L-2.6 -2.6 Z" className="fill-ivory/35 transition-[fill] duration-500 group-data-[state=current]/wp:fill-amber-bright" />
        </g>
      ) : w.kind === "camp" ? (
        <g transform={`translate(${w.x} ${w.y})`}>
          <path d="M-8 5 L0 -8 L8 5 Z" fill="#070f20" className="stroke-amber/70" />
          <circle cy="9" r="2" className="fill-amber" />
        </g>
      ) : (
        <g transform={`translate(${w.x} ${w.y})`}>
          <circle r="7" fill="#070f20" className="stroke-ivory/30 transition-[stroke] duration-500 group-data-[state=reached]/wp:stroke-amber group-data-[state=current]/wp:stroke-amber-bright" />
          <circle r="2.4" className="fill-ivory/25 transition-[fill] duration-500 group-data-[state=reached]/wp:fill-amber group-data-[state=current]/wp:fill-amber-bright" />
        </g>
      )}
      <g transform={`translate(${w.x + (right ? 18 : -18)} ${w.y})`} textAnchor={right ? "start" : "end"}>
        <text y="-3" fontSize="9" letterSpacing="1.6" fontFamily="var(--font-mono)" className="fill-mist-dim transition-[fill] duration-500 group-data-[state=current]/wp:fill-amber">
          {String(i).padStart(2, "0")}
        </text>
        <text y="11" fontSize="12.5" fontFamily="var(--font-sans)" className="fill-ivory/45 transition-[fill] duration-500 group-data-[state=reached]/wp:fill-ivory/75 group-data-[state=current]/wp:fill-ivory">
          {w.label}
        </text>
      </g>
    </g>
  );
}

function ExpeditionMap({ waypoints, segs }: { waypoints: Waypoint[]; segs: string[] }) {
  const full = segs.map((s, i) => (i === 0 ? s : s.replace(/^M[^C]+/, ""))).join(" ");
  return (
    <div className="relative flex h-full flex-col justify-center py-24 pr-6 xl:pr-10">
      <div className="mono mb-3 flex items-center justify-between text-mist-dim">
        <span>Expedition chart · Sheet 01</span>
        <span data-hud-coords>N 17°23′ · E 78°29′</span>
      </div>
      <div className="relative min-h-0 flex-1 border border-hair bg-night-2/35 backdrop-blur-[2px]">
        <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} preserveAspectRatio="xMidYMid meet" className="absolute inset-0 h-full w-full overflow-visible">
          {/* grid */}
          {Array.from({ length: 8 }, (_, i) => (
            <line key={`gx${i}`} x1={(i * MAP_W) / 7} y1="0" x2={(i * MAP_W) / 7} y2={MAP_H} stroke="rgb(242 235 221 / 0.03)" />
          ))}
          {Array.from({ length: 16 }, (_, i) => (
            <line key={`gy${i}`} x1="0" y1={(i * MAP_H) / 15} x2={MAP_W} y2={(i * MAP_H) / 15} stroke="rgb(242 235 221 / 0.03)" />
          ))}
          <Contours />
          <MapGlyphs />

          {/* the whole route, faint and dotted: the unexplored path */}
          <path d={full} fill="none" stroke="rgb(242 235 221 / 0.16)" strokeWidth="1" strokeDasharray="2 6" />
          {/* travelled route */}
          <path data-route d={full} fill="none" stroke="#e4a253" strokeWidth="1.6" strokeLinecap="round" style={{ filter: "drop-shadow(0 0 4px rgb(228 162 83 / 0.5))" }} />
          {/* measuring segments (invisible) */}
          {segs.map((d, i) => (
            <path key={i} data-seg={i} d={d} fill="none" stroke="none" />
          ))}

          {waypoints.map((w, i) => (
            <WaypointGlyph key={w.key} w={w} i={i} />
          ))}

          {/* marker */}
          <g data-marker transform={`translate(${waypoints[0].x} ${waypoints[0].y})`}>
            <circle r="18" fill="rgb(228 162 83 / 0.12)" />
            <circle r="10" fill="none" stroke="#f0b973" strokeOpacity="0.8" style={{ transformBox: "fill-box", transformOrigin: "center" }} className="motion-safe:animate-[ping-ring_2.4s_ease-out_infinite]" />
            <circle r="5" fill="#f0b973" stroke="#070f20" strokeWidth="2" />
          </g>
        </svg>

        {/* compass */}
        <svg viewBox="-40 -40 80 80" className="absolute right-4 top-4 size-20" aria-hidden>
          <circle r="34" fill="#070f20" fillOpacity="0.7" stroke="rgb(242 235 221 / 0.18)" />
          {Array.from({ length: 24 }, (_, i) => {
            const a = (i / 24) * Math.PI * 2;
            const r2 = i % 6 ? 31 : 27;
            return <line key={i} x1={round(Math.sin(a) * 34)} y1={round(-Math.cos(a) * 34)} x2={round(Math.sin(a) * r2)} y2={round(-Math.cos(a) * r2)} stroke="rgb(242 235 221 / 0.3)" strokeWidth="0.8" />;
          })}
          <text y="-18" textAnchor="middle" fontSize="8" fill="#e4a253" fontFamily="var(--font-display)">
            N
          </text>
          <g data-needle>
            <path d="M0 -22 L4 0 L-4 0 Z" fill="#e4a253" />
            <path d="M0 22 L4 0 L-4 0 Z" fill="rgb(242 235 221 / 0.35)" />
          </g>
          <circle r="2.5" fill="#070f20" stroke="#f2ebdd" strokeWidth="0.8" />
        </svg>
      </div>
      {/* readout */}
      <div className="mt-4">
        <div className="h-px w-full bg-hair">
          <div data-hud-bar className="h-px origin-left bg-amber" style={{ transform: "scaleX(0)" }} />
        </div>
        <p className="mono mt-3 flex items-center justify-between gap-4 text-mist-dim">
          <span className="min-w-0 truncate">
            Waypoint <span data-hud-index className="text-amber">00</span> / {String(waypoints.length - 1).padStart(2, "0")} · <span data-hud-label className="text-ivory">Basecamp</span>
          </span>
          <span className="shrink-0">
            <span data-hud-pct className="text-ivory">0</span>% travelled
          </span>
        </p>
      </div>
    </div>
  );
}

/** Mobile: a compact trail pinned under the nav. */
function MobileTrail({ waypoints }: { waypoints: Waypoint[] }) {
  return (
    <div className="sticky top-16 z-30 -mx-5 border-b border-hair bg-night/85 px-5 py-2.5 backdrop-blur-md sm:-mx-8 sm:px-8 lg:hidden">
      <div className="relative flex items-center justify-between">
        <span aria-hidden className="absolute inset-x-1 top-1/2 h-px -translate-y-1/2 bg-ivory/12" />
        <span aria-hidden data-mtrail-bar className="absolute left-1 top-1/2 h-px w-[calc(100%-0.5rem)] origin-left -translate-y-1/2 bg-amber" style={{ transform: "translateY(-50%) scaleX(0)" }} />
        {waypoints.map((w, i) => (
          <span key={w.key} data-mwp={i} data-state="ahead" className={`relative z-10 block size-2.5 border bg-night transition-colors duration-300 data-[state=current]:border-amber-bright data-[state=current]:bg-amber data-[state=reached]:border-amber data-[state=ahead]:border-ivory/30 ${w.kind === "discovery" ? "rotate-45" : "rounded-full"}`} />
        ))}
      </div>
      <p className="mono mt-2 flex justify-between text-[0.6rem] text-mist-dim">
        <span>
          <span data-hud-index className="text-amber">00</span> · <span data-hud-label className="text-ivory">Basecamp</span>
        </span>
        <span>
          <span data-hud-pct>0</span>%
        </span>
      </p>
    </div>
  );
}

/* =========================================================================
 * Scenes
 * ====================================================================== */

function SceneLabel({ n, name }: { n: number; name: string }) {
  return (
    <p data-r className="mono flex items-center gap-3 text-amber">
      <span>Waypoint {String(n).padStart(2, "0")}</span>
      <span aria-hidden className="h-px w-8 bg-amber/50" />
      <span className="text-mist">{name}</span>
    </p>
  );
}

function Explorer({ content }: { content: PortfolioContent }) {
  const { profile, about, education } = content;
  const e = education[0];
  const entries = [
    e ? ["Station", `${e.shortName || e.institution}, ${e.location}`] : null,
    e ? ["Programme", `${e.degree} · ${e.start}–${e.end}`] : null,
    e?.score ? [e.scoreLabel, e.score] : null,
    about.focus.length ? ["Fields", about.focus.slice(0, 3).join(" · ")] : null,
  ].filter(Boolean) as [string, string][];
  return (
    <section id="about" data-scene="explorer" className="relative flex min-h-[100svh] flex-col justify-center py-28">
      <SceneLabel n={1} name="The Explorer" />
      <h2 data-r="title" className="display mt-7 text-[clamp(2.8rem,6vw,5.4rem)] leading-[0.95] text-ivory">
        {profile.fullName}
      </h2>
      <p data-r className="mt-7 max-w-[34rem] text-[1.12rem] leading-relaxed text-ivory-dim text-pretty">
        {about.paragraphs[0]}
      </p>
      <dl className="mt-10 max-w-[34rem] border-t border-hair">
        {entries.map(([k, v]) => (
          <div key={k} data-r className="grid grid-cols-[6.5rem_1fr] gap-4 border-b border-hair py-3.5">
            <dt className="mono pt-0.5 text-mist-dim">{k}</dt>
            <dd className={`text-sm ${k === e?.scoreLabel ? "display text-[1.6rem] leading-none text-amber-bright" : "text-ivory"}`}>{v}</dd>
          </div>
        ))}
      </dl>
      <p data-r className="mono mt-6 text-mist-dim">
        Entry logged at basecamp · {profile.location}
      </p>
    </section>
  );
}

function Toolkit({ content }: { content: PortfolioContent }) {
  const used = useMemo(() => {
    const s = new Set<string>();
    content.projects.filter((p) => p.published).forEach((p) => p.tech.forEach((t) => s.add(t.toLowerCase())));
    return s;
  }, [content.projects]);
  return (
    <section id="skills" data-scene="toolkit" className="relative flex min-h-[100svh] flex-col justify-center py-28">
      <SceneLabel n={2} name="The Toolkit" />
      <h2 data-r="title" className="display mt-7 text-[clamp(2.6rem,5.4vw,4.6rem)] leading-[0.98] text-ivory">
        Instruments for <em className="text-amber-bright">the climb.</em>
      </h2>
      <ol className="mt-12 max-w-[40rem]">
        {content.skills.map((c, i) => (
          <li key={c.id} data-r className="grid gap-x-6 gap-y-2 border-t border-hair py-5 last:border-b sm:grid-cols-[11rem_1fr]">
            <p className="flex items-baseline gap-3">
              <span className="mono text-mist-dim">{String(i + 1).padStart(2, "0")}</span>
              <span className="text-[0.98rem] text-ivory">{c.name}</span>
            </p>
            <ul className="flex flex-wrap gap-x-1.5 gap-y-1.5">
              {c.items.map((s) => {
                const u = used.has(s.toLowerCase());
                return (
                  <li key={s} className={`rounded-full border px-2.5 py-0.5 text-[0.78rem] transition-colors duration-300 hover:border-amber/50 hover:text-ivory ${u ? "border-amber/35 text-ivory" : "border-ivory/10 text-mist"}`}>
                    {s}
                    {u ? <span className="sr-only"> (used in the discoveries)</span> : null}
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ol>
      <p data-r className="mono mt-5 flex items-center gap-2 text-mist-dim">
        <span aria-hidden className="size-1.5 rounded-full border border-amber/60" /> Outlined in amber: used in the discoveries ahead
      </p>
    </section>
  );
}

const num = (i: number) => String(i + 1).padStart(2, "0");

function DiscoveryActions({ p, onOpen }: { p: Project; onOpen: () => void }) {
  const ghost = "inline-flex items-center gap-2 rounded-full border border-ivory/15 px-4 py-2.5 text-sm text-ivory transition-[border-color,color,transform] duration-300 hover:-translate-y-0.5 hover:border-amber/60 hover:text-amber-bright";
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={onOpen} className="group inline-flex items-center gap-2 rounded-full bg-ivory px-4 py-2.5 text-sm font-medium text-night transition-[background-color,transform] duration-300 hover:-translate-y-0.5 hover:bg-amber-bright">
        Explore discovery <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        <span className="sr-only">: {p.title}</span>
      </button>
      {p.github ? (
        <a href={p.github} target="_blank" rel="noreferrer noopener" className={ghost}>
          <GithubIcon className="size-4" /> Code<span className="sr-only"> for {p.title} (opens in a new tab)</span>
        </a>
      ) : null}
      {p.demo ? (
        <a href={p.demo} target="_blank" rel="noreferrer noopener" className={ghost}>
          Live demo <ArrowUpRight className="size-4" />
          <span className="sr-only"> of {p.title} (opens in a new tab)</span>
        </a>
      ) : null}
    </div>
  );
}

function Findings({ items }: { items: string[] }) {
  return (
    <ul className="grid gap-x-8 gap-y-2.5 sm:grid-cols-2">
      {items.slice(0, 4).map((f) => (
        <li key={f} className="flex gap-3 text-[0.9rem] leading-snug text-ivory-dim">
          <span aria-hidden className="mt-[0.5em] size-1.5 shrink-0 rotate-45 bg-amber" />
          {f}
        </li>
      ))}
    </ul>
  );
}

function Tech({ items }: { items: string[] }) {
  return (
    <p className="mono flex flex-wrap gap-x-3 gap-y-1 text-mist">
      {items.map((t, i) => (
        <span key={t}>
          {i ? <span className="mr-3 text-mist-dim">/</span> : null}
          {t}
        </span>
      ))}
    </p>
  );
}

/** Each discovery gets its own composition. */
function Discovery({ p, i, onOpen }: { p: Project; i: number; onOpen: () => void }) {
  const head = (
    <>
      <p className="mono text-amber">
        Discovery {num(i)} · {p.tagline}
      </p>
      <h3 className="display mt-4 text-[clamp(2.6rem,5.2vw,4.6rem)] leading-[0.95] text-ivory">{p.title}</h3>
    </>
  );
  const bigNum = (
    <span aria-hidden className="display pointer-events-none select-none text-[clamp(7rem,15vw,13rem)] leading-[0.75] text-transparent [-webkit-text-stroke:1px_rgb(228_162_83/0.45)]">
      {num(i)}
    </span>
  );

  if (i % 3 === 0) {
    // Survey plate: wide artwork above, numerals breaking the frame
    return (
      <article className="relative w-full">
        <div className="relative">
          <div className="aspect-[2.2/1] max-h-[30vh] w-full overflow-hidden border border-line-strong [mask-image:linear-gradient(to_bottom,black_55%,transparent)]">
            <ProjectCover project={p} />
          </div>
          <div className="absolute -bottom-6 right-0">{bigNum}</div>
        </div>
        <div className="relative -mt-12 max-w-[38rem]">
          {head}
          <p className="mt-4 text-[1.05rem] leading-relaxed text-ivory-dim">{p.summary}</p>
          <div className="mt-6">
            <Findings items={p.features} />
          </div>
          <div className="mt-6">
            <Tech items={p.tech} />
          </div>
          <div className="mt-7">
            <DiscoveryActions p={p} onOpen={onOpen} />
          </div>
        </div>
      </article>
    );
  }
  if (i % 3 === 1) {
    // Instrument reading: tall chart on the side
    return (
      <article className="relative grid w-full items-center gap-8 md:grid-cols-[0.8fr_1.2fr]">
        <div className="relative">
          <div className="aspect-[3/4] max-h-[56vh] overflow-hidden border border-line-strong">
            <ProjectCover project={p} className="scale-[1.6]" />
          </div>
          <div className="absolute -left-3 -top-8">{bigNum}</div>
        </div>
        <div className="min-w-0">
          {head}
          <p className="mt-4 text-[1.05rem] leading-relaxed text-ivory-dim">{p.summary}</p>
          <div className="mt-6">
            <Findings items={p.features} />
          </div>
          <div className="mt-6">
            <Tech items={p.tech} />
          </div>
          <div className="mt-7">
            <DiscoveryActions p={p} onOpen={onOpen} />
          </div>
        </div>
      </article>
    );
  }
  // Signal: circular emblem with the numerals behind the title
  return (
    <article className="relative w-full">
      <div className="pointer-events-none absolute -right-6 -top-10 size-[min(22rem,38vw)] overflow-hidden rounded-full border border-line-strong opacity-90 [mask-image:radial-gradient(circle,black_60%,transparent_72%)] max-md:hidden">
        <ProjectCover project={p} className="scale-[1.5]" />
      </div>
      <div className="relative max-w-[36rem]">
        <div className="-mb-16 -ml-2">{bigNum}</div>
        {head}
        <p className="mt-4 text-[1.05rem] leading-relaxed text-ivory-dim">{p.summary}</p>
        <div className="mt-6">
          <Findings items={p.features} />
        </div>
        <div className="mt-6">
          <Tech items={p.tech} />
        </div>
        <div className="mt-7">
          <DiscoveryActions p={p} onOpen={onOpen} />
        </div>
      </div>
    </article>
  );
}

function Discoveries({ projects, firstIndex, onOpen }: { projects: Project[]; firstIndex: number; onOpen: (id: string) => void }) {
  return (
    <section id="projects" data-scene="discoveries" className="relative pt-28">
      <div data-scene-head>
        <SceneLabel n={firstIndex} name="The Discoveries" />
        <h2 data-r="title" className="display mt-7 text-[clamp(2.6rem,5.4vw,4.6rem)] leading-[0.98] text-ivory">
          {projects.length === 3 ? "Three" : projects.length} discoveries <em className="text-amber-bright">along the route.</em>
        </h2>
      </div>
      {/* Desktop: pinned stage where discoveries take turns. Mobile / reduced motion: a simple stack. */}
      <div data-pin-stage className="relative lg:h-[100svh]">
        {projects.map((p, i) => (
          <div key={p.id} data-plate={i} className="relative flex items-center py-16 lg:absolute lg:inset-0 lg:py-20">
            <Discovery p={p} i={i} onOpen={() => onOpen(p.id)} />
          </div>
        ))}
      </div>
    </section>
  );
}

function Milestones({ content, n }: { content: PortfolioContent; n: number }) {
  return (
    <section id="achievements" data-scene="milestones" className="relative flex min-h-[100svh] flex-col justify-center py-28">
      <SceneLabel n={n} name="The Milestones" />
      <h2 data-r="title" className="display mt-7 text-[clamp(2.6rem,5.4vw,4.6rem)] leading-[0.98] text-ivory">
        Marked <em className="text-amber-bright">on the way up.</em>
      </h2>
      <ol className="relative mt-12 max-w-[38rem]">
        <span aria-hidden className="absolute bottom-3 left-[4.5px] top-3 w-px bg-gradient-to-b from-amber/60 via-ivory/12 to-transparent" />
        {content.achievements.map((a) => {
          const Icon = a.kind === "certification" ? BadgeCheck : Award;
          return (
            <li key={a.id} data-r className="relative grid grid-cols-[1fr_auto] items-baseline gap-x-6 py-3.5 pl-8">
              <span aria-hidden className="absolute left-0 top-[1.35rem] size-2.5 rotate-45 border border-amber/70 bg-night" />
              <div className="min-w-0">
                <p className="text-[0.98rem] leading-snug text-ivory">
                  {a.title}
                  {a.certificateUrl || a.link ? (
                    <a href={a.certificateUrl || a.link} target="_blank" rel="noreferrer noopener" className="ml-2 inline-flex translate-y-0.5 text-mist transition-colors hover:text-amber-bright" aria-label={`${a.certificateUrl ? "Certificate" : "Project"} for ${a.title} (opens in a new tab)`}>
                      <Icon className="size-3.5" />
                    </a>
                  ) : null}
                </p>
                <p className="mt-0.5 text-[0.8rem] text-mist">{a.organization}</p>
              </div>
              <p className="mono text-mist-dim">{a.date}</p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Destination({ content, n, onContact }: { content: PortfolioContent; n: number; onContact: () => void }) {
  const { contact, social, resume, profile } = content;
  const ghost = "inline-flex items-center gap-2 rounded-full border border-ivory/20 bg-night/40 px-5 py-3 text-sm text-ivory backdrop-blur-sm transition-[border-color,color,transform] duration-300 hover:-translate-y-0.5 hover:border-amber/60 hover:text-amber-bright";
  return (
    <section id="connect" data-scene="destination" className="relative isolate flex min-h-[max(100svh,820px)] flex-col items-center overflow-hidden px-5 pt-32 text-center sm:px-8">
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-[70%] bg-[radial-gradient(60%_55%_at_50%_85%,rgb(228_162_83/0.16),transparent_70%)]" />
      <p data-r className="mono text-amber">
        Waypoint {String(n).padStart(2, "0")} · Final destination
      </p>
      <h2 data-r="title" className="display mt-7 max-w-[14ch] text-[clamp(3rem,7.4vw,6.6rem)] leading-[0.95] text-ivory text-balance">
        {contact.heading}
      </h2>
      <p data-r className="mt-7 max-w-xl text-[1.08rem] leading-relaxed text-ivory-dim text-pretty">
        {contact.intro}
      </p>
      <div data-r className="mt-10 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={onContact}
          className="group inline-flex items-center gap-2.5 rounded-full bg-amber px-6 py-3 text-sm font-medium text-night shadow-[0_10px_36px_-8px_rgb(228_162_83/0.7)] transition-[background-color,transform] duration-300 hover:-translate-y-0.5 hover:bg-amber-bright"
        >
          <Send className="size-4" /> Contact me
        </button>
        {social.github ? (
          <a href={social.github} target="_blank" rel="noreferrer noopener" className={ghost}>
            <GithubIcon className="size-4" /> GitHub<span className="sr-only"> (opens in a new tab)</span>
          </a>
        ) : null}
        {social.linkedin ? (
          <a href={social.linkedin} target="_blank" rel="noreferrer noopener" className={ghost}>
            <LinkedinIcon className="size-4" /> LinkedIn<span className="sr-only"> (opens in a new tab)</span>
          </a>
        ) : null}
        <a href={resume.url} download={resume.downloadName} className={ghost}>
          <Download className="size-4" /> {profile.secondaryCtaLabel}
        </a>
      </div>
      <div data-r className="mt-8 w-full max-w-md text-left">
        <CopyEmail email={social.email} />
      </div>
      <div className="h-[clamp(240px,40vh,420px)] w-full shrink-0" />
      <Landscape variant="beacon" className="-z-10 h-[clamp(260px,46vh,460px)]" />
    </section>
  );
}

function ContactDialog({ content, open, onClose }: { content: PortfolioContent; open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useGSAP(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      document.body.style.overflow = "hidden";
      gsap.fromTo(d, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power3.out" });
    } else if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      aria-labelledby="contact-dialog-title"
      onClose={() => {
        document.body.style.overflow = "";
        onClose();
      }}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      className="m-auto max-h-[92dvh] w-[min(640px,94vw)] overflow-y-auto border border-line-strong bg-night-2 p-0 text-ivory shadow-2xl shadow-black/60 backdrop:bg-[#040a17]/85 backdrop:backdrop-blur-sm"
    >
      <div className="relative p-6 sm:p-9">
        <button type="button" onClick={() => ref.current?.close()} className="absolute right-4 top-4 grid size-9 place-items-center rounded-full border border-hair text-mist transition-colors hover:text-ivory" aria-label="Close">
          <X className="size-4" />
        </button>
        <p className="mono text-amber">Transmission</p>
        <h2 id="contact-dialog-title" className="display mt-3 text-[2.4rem] leading-none text-ivory">
          Send a signal
        </h2>
        <div className="mt-6">
          <ContactForm content={content} />
        </div>
      </div>
    </dialog>
  );
}

/* =========================================================================
 * Choreography
 * ====================================================================== */

export function Journey({ content }: { content: PortfolioContent }) {
  const root = useRef<HTMLDivElement>(null);
  const published = useMemo(() => content.projects.filter((p) => p.published), [content.projects]);
  const discoveries = useMemo(() => {
    const f = published.filter((p) => p.featured);
    return (f.length ? f : published).slice(0, 3);
  }, [published]);
  const waypoints = useMemo(() => buildWaypoints(discoveries), [discoveries]);
  const segs = useMemo(() => segments(waypoints), [waypoints]);
  const nD = discoveries.length;
  const [openId, setOpenId] = useState<string | null>(null);
  const [contactOpen, setContactOpen] = useState(false);
  const open = published.find((p) => p.id === openId) ?? null;

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const route = q("[data-route]")[0] as unknown as SVGPathElement | undefined;
      const marker = q("[data-marker]")[0] as unknown as SVGGElement | undefined;
      const needle = q("[data-needle]")[0];
      if (!route || !marker) return;

      // Fractions of the route length at which each waypoint is reached.
      const segLens = (q("[data-seg]") as unknown as SVGPathElement[]).map((s) => s.getTotalLength());
      const total = route.getTotalLength();
      const fr = [0];
      segLens.forEach((l) => fr.push(fr[fr.length - 1] + l / total));
      fr[fr.length - 1] = 1;
      route.style.strokeDasharray = `${total}`;

      const wpEls = q("[data-wp]");
      const mwpEls = q("[data-mwp]");
      const idxEls = q("[data-hud-index]");
      const labelEls = q("[data-hud-label]");
      const pctEls = q("[data-hud-pct]");
      const bar = q("[data-hud-bar]")[0];
      const mbar = q("[data-mtrail-bar]")[0];
      let lastIdx = -1;

      const draw = (p: number) => {
        route.style.strokeDashoffset = `${total * (1 - p)}`;
        const pt = route.getPointAtLength(total * p);
        marker.setAttribute("transform", `translate(${round(pt.x)} ${round(pt.y)})`);
        let idx = 0;
        for (let k = 0; k < fr.length; k++) if (p >= fr[k] - 0.004) idx = k;
        if (idx !== lastIdx) {
          lastIdx = idx;
          wpEls.forEach((el, k) => el.setAttribute("data-state", k < idx ? "reached" : k === idx ? "current" : "ahead"));
          mwpEls.forEach((el, k) => el.setAttribute("data-state", k < idx ? "reached" : k === idx ? "current" : "ahead"));
          idxEls.forEach((el) => (el.textContent = String(idx).padStart(2, "0")));
          labelEls.forEach((el) => (el.textContent = waypoints[idx].label));
        }
        pctEls.forEach((el) => (el.textContent = String(Math.round(p * 100))));
        if (bar) bar.style.transform = `scaleX(${p})`;
        if (mbar) mbar.style.transform = `translateY(-50%) scaleX(${p})`;
        // The compass needle points at the next waypoint.
        const next = waypoints[Math.min(idx + 1, waypoints.length - 1)];
        const ang = idx >= waypoints.length - 1 ? 0 : (Math.atan2(next.x - pt.x, pt.y - next.y) * 180) / Math.PI;
        if (needle) gsap.to(needle, { rotation: ang, svgOrigin: "0 0", duration: 0.6, ease: "power2.out", overwrite: true });
      };

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const proxy = { p: 0 };
      const setP = reduce ? (v: number) => draw(v) : gsap.quickTo(proxy, "p", { duration: 0.55, ease: "power2.out", onUpdate: () => draw(proxy.p) });

      // A "leg" moves the marker from waypoint a to b as its progress goes 0 → 1.
      type Leg = { a: number; b: number; progress: () => number };
      // Legs are kept in scroll order: before the discoveries, the responsive middle, after.
      const before: Leg[] = [];
      const middle: Leg[] = [];
      const after: Leg[] = [];
      let legs: Leg[] = before;
      const update = () => {
        let p = 0;
        for (const l of [...before, ...middle, ...after]) {
          const t = l.progress();
          if (t > 0) p = fr[l.a] + (fr[l.b] - fr[l.a]) * t;
        }
        setP(p);
      };
      const legFor = (trigger: Element, a: number, b: number, start = "top 85%", end = "top 30%") => {
        const st = ScrollTrigger.create({ trigger, start, end, onUpdate: update, onRefresh: update });
        legs.push({ a, b, progress: () => st.progress });
      };

      const sceneEl = (name: string) => q(`[data-scene="${name}"]`)[0];
      const D0 = 3; // index of the first discovery waypoint
      legFor(sceneEl("explorer"), 0, 1);
      legFor(sceneEl("toolkit"), 1, 2);
      legFor(q("[data-scene-head]")[0], 2, D0, "top 85%", "top 25%");

      const mm = gsap.matchMedia();
      mm.add(
        { desktop: "(min-width: 1024px)", motion: "(prefers-reduced-motion: no-preference)" },
        (ctx) => {
          const { desktop, motion } = ctx.conditions as { desktop: boolean; motion: boolean };
          middle.length = 0;
          legs = middle;
          const plates = q("[data-plate]");
          const stage = q("[data-pin-stage]")[0];

          if (desktop && motion && nD > 1) {
            // Pinned stage: discoveries take turns while the marker hops between them.
            const D = nD - 0.6;
            gsap.set(plates.slice(1), { autoAlpha: 0, y: 70 });
            const tl = gsap.timeline({ defaults: { ease: "power2.inOut" } });
            for (let k = 1; k < nD; k++) {
              tl.to(plates[k - 1], { autoAlpha: 0, y: -60, duration: 0.3 }, k - 0.5);
              tl.to(plates[k], { autoAlpha: 1, y: 0, duration: 0.35 }, k - 0.42);
            }
            tl.set({}, {}, D);
            const pin = ScrollTrigger.create({ trigger: stage, start: "top top", end: () => `+=${D * window.innerHeight}`, pin: true, scrub: 0.6, animation: tl, onUpdate: update, onRefresh: update, refreshPriority: 1 });
            for (let k = 1; k < nD; k++) {
              const s = (k - 0.5) / D;
              const e = (k - 0.1) / D;
              middle.push({ a: D0 + k - 1, b: D0 + k, progress: () => gsap.utils.clamp(0, 1, (pin.progress - s) / (e - s)) });
            }
          } else {
            plates.slice(1).forEach((pl, k) => legFor(pl, D0 + k, D0 + k + 1, "top 80%", "top 35%"));
          }

          // Choreographed reveals for each scene
          if (motion) {
            q("[data-scene]").forEach((scene) => {
              const own = (Array.from(scene.querySelectorAll("[data-r]")) as HTMLElement[]).filter((el) => !el.closest("[data-plate]") || el.closest('[data-plate="0"]'));
              if (!own.length) return;
              gsap.from(own, {
                autoAlpha: 0,
                y: 28,
                duration: 0.9,
                ease: "power3.out",
                stagger: 0.07,
                scrollTrigger: { trigger: scene, start: "top 72%", toggleActions: "play none none reverse" },
              });
            });
            // The first discovery's details arrive with the stage
            gsap.from(plates[0], { autoAlpha: 0, y: 50, duration: 1, ease: "power3.out", scrollTrigger: { trigger: stage, start: "top 75%", toggleActions: "play none none reverse" } });
            if (!desktop) plates.slice(1).forEach((pl) => gsap.from(pl, { autoAlpha: 0, y: 40, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: pl, start: "top 80%", toggleActions: "play none none reverse" } }));

            // Destination: the beacon rises out of the dark
            const beacon = q('[data-scene="destination"] [data-beacon]')[0];
            if (beacon) gsap.from(beacon, { autoAlpha: 0, y: 60, transformOrigin: "50% 100%", duration: 1.4, ease: "power3.out", scrollTrigger: { trigger: sceneEl("destination"), start: "top 55%", toggleActions: "play none none reverse" } });
            const layers = q('[data-scene="destination"] [data-layer]');
            layers.forEach((l, i) => gsap.fromTo(l, { y: 50 + i * 30 }, { y: 0, ease: "none", scrollTrigger: { trigger: sceneEl("destination"), start: "top bottom", end: "bottom bottom", scrub: 0.8 } }));
          }
          // Pins created after later triggers (e.g. on a breakpoint change) must be measured first.
          ScrollTrigger.sort();
          ScrollTrigger.refresh();
          update();
          return () => {
            middle.length = 0;
          };
        },
      );

      legs = after;
      legFor(q("[data-scene='milestones']")[0], D0 + nD - 1, D0 + nD);
      legFor(sceneEl("destination"), D0 + nD, D0 + nD + 1, "top 95%", "top 45%");

      // Sky tint follows the scene in view
      const tints = gsap.utils.toArray<HTMLElement>("[data-tint]");
      const setTint = (name: string | null) => tints.forEach((t) => gsap.to(t, { opacity: t.dataset.tint === name ? 1 : 0, duration: 1.4, ease: "power2.out", overwrite: true }));
      q("[data-scene]").forEach((scene) =>
        ScrollTrigger.create({ trigger: scene, start: "top 55%", end: "bottom 55%", onToggle: (s) => s.isActive && setTint((scene as HTMLElement).dataset.scene ?? null), onLeaveBack: () => (scene as HTMLElement).dataset.scene === "explorer" && setTint(null) }),
      );

      // The moon travels across the sky over the whole journey
      if (!reduce) {
        const moon = document.getElementById("journey-moon");
        if (moon) {
          const wide = window.matchMedia("(min-width: 1024px)").matches;
          // Desktop: an arc across the upper sky behind the map. Mobile: it recedes so text stays legible.
          gsap.to(moon, {
            x: () => (wide ? -window.innerWidth * 0.3 : -window.innerWidth * 0.12),
            y: () => (wide ? window.innerHeight * 0.06 : -20),
            autoAlpha: wide ? 0.85 : 0.18,
            scale: wide ? 0.85 : 0.8,
            ease: "none",
            scrollTrigger: { start: 0, end: wide ? "max" : () => window.innerHeight, scrub: 1.2, invalidateOnRefresh: true },
          });
        }
        const mid = document.querySelector("[data-backdrop] [data-sky-mid]");
        if (mid) gsap.to(mid, { y: -120, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 1 } });
      }

      // Fonts change text metrics; recompute positions once they're in.
      document.fonts?.ready.then(() => ScrollTrigger.refresh());
      update();
    },
    { scope: root, dependencies: [waypoints, nD] },
  );

  return (
    <div ref={root}>
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(340px,40%)] lg:gap-14">
        <div className="relative min-w-0">
          <MobileTrail waypoints={waypoints} />
          <Explorer content={content} />
          <Toolkit content={content} />
          <Discoveries projects={discoveries} firstIndex={3} onOpen={setOpenId} />
          <Milestones content={content} n={3 + nD} />
        </div>
        <aside aria-label="Expedition map" className="relative hidden lg:block">
          <div className="sticky top-0 h-[100svh]">
            <ExpeditionMap waypoints={waypoints} segs={segs} />
          </div>
        </aside>
      </div>
      <Destination content={content} n={4 + nD} onContact={() => setContactOpen(true)} />
      <CaseStudy project={open} index={open ? published.indexOf(open) : 0} onClose={() => setOpenId(null)} />
      <ContactDialog content={content} open={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
