"use client";

import { useMemo } from "react";
import type { Project } from "@/lib/content";
import { StarMark, round, seeded } from "./primitives";
import { blobPath } from "./journeyModel";

/* =========================================================================
 * Conceptual illustrations, one per discovery.
 *
 * They are drawn to express each system's idea (instrument, forecast field,
 * retrieval network). They are not screenshots and don't depict real UI.
 *
 * Animation hooks, driven by GSAP in Discoveries.tsx:
 *   [data-draw]  stroke elements with pathLength=1, drawn on
 *   [data-pop]   groups that fade in
 * Without JavaScript or with reduced motion everything is simply visible.
 * ====================================================================== */

const IV = "#f2ebdd";
const AM = "#e4a253";
const AMB = "#f0b973";
const MONO = "var(--font-mono)";

const line = (stroke: string, w = 1, op = 1) => ({ stroke, strokeWidth: w, strokeOpacity: op, fill: "none" as const });

function ticks(cx: number, cy: number, r: number, count: number, long: number, short: number, every: number) {
  let d = "";
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const len = i % every === 0 ? long : short;
    d += `M${round(cx + Math.sin(a) * r)} ${round(cy - Math.cos(a) * r)} L${round(cx + Math.sin(a) * (r - len))} ${round(cy - Math.cos(a) * (r - len))} `;
  }
  return d;
}

/* ---- 01 · weather observatory ------------------------------------------ */

function ObservatoryArt({ id }: { id: string }) {
  const g = useMemo(() => {
    const r = seeded(`${id}-sky`);
    const C = { x: 200, y: 246 };
    const pts = Array.from({ length: 64 }, () => {
      const a = r() * Math.PI * 2;
      const d = Math.sqrt(r()) * 168;
      return { x: round(C.x + Math.cos(a) * d), y: round(C.y + Math.sin(a) * d) };
    });
    const cl = { x: 270, y: 170 };
    const cluster = Array.from({ length: 5 }, (_, i) => {
      const a = (i / 5) * Math.PI * 2 + 0.5;
      const d = 9 + r() * 22;
      return { x: round(cl.x + Math.cos(a) * d), y: round(cl.y + Math.sin(a) * d) };
    });
    let links = "";
    pts.forEach((p, i) => {
      let best = -1;
      let bd = 58;
      pts.forEach((q, j) => {
        if (j <= i) return;
        const d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < bd) {
          bd = d;
          best = j;
        }
      });
      if (best >= 0) links += `M${p.x} ${p.y} L${pts[best].x} ${pts[best].y} `;
    });
    let clusterLinks = `M${cluster[0].x} ${cluster[0].y}`;
    cluster.slice(1).forEach((c) => (clusterLinks += ` L${c.x} ${c.y}`));
    clusterLinks += ` L${cluster[0].x} ${cluster[0].y}`;
    // a quiet weather signal along the base, with one anomaly spike
    let wave = "";
    let spike = "";
    for (let x = 28; x <= 372; x += 4) {
      const base = 478 + Math.sin(x * 0.21) * 3 + (r() - 0.5) * 3;
      wave += `${wave ? " L" : "M"}${x} ${round(base)}`;
      if (x >= 262 && x <= 290) spike += `${spike ? " L" : "M"}${x} ${round(base - Math.sin(((x - 262) / 28) * Math.PI) * 24)}`;
    }
    return {
      C,
      cl,
      cluster,
      links,
      clusterLinks,
      wave,
      spike,
      contours: [0, 1, 2, 3].map((k) => blobPath(232, 212, 76 + k * 38, 58 + k * 32, 0.7 + k * 0.6, 0.1)),
      groups: [pts.slice(0, 16), pts.slice(16, 32), pts.slice(32, 48), pts.slice(48)],
      bezel: ticks(C.x, C.y, 190, 120, 9, 4, 10),
    };
  }, [id]);

  return (
    <svg viewBox="0 0 400 500" className="absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <radialGradient id={`${id}-sweep`} cx="200" cy="246" r="190" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={AMB} stopOpacity="0.34" />
          <stop offset="1" stopColor={AMB} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor={AMB} stopOpacity="0.5" />
          <stop offset="1" stopColor={AMB} stopOpacity="0" />
        </radialGradient>
      </defs>
      {g.contours.map((d, i) => (
        <path key={i} data-draw pathLength={1} d={d} {...line(IV, 0.8, 0.1)} />
      ))}
      {[40, 80, 120, 160, 190].map((r) => (
        <circle key={r} data-draw pathLength={1} cx={g.C.x} cy={g.C.y} r={r} {...line(IV, r === 190 ? 1.1 : 0.8, r === 190 ? 0.3 : 0.16)} />
      ))}
      <path data-draw pathLength={1} d={`M${g.C.x} ${g.C.y - 190} V${g.C.y + 190} M${g.C.x - 190} ${g.C.y} H${g.C.x + 190}`} {...line(IV, 0.7, 0.1)} />
      <path data-draw pathLength={1} d={g.bezel} {...line(IV, 0.8, 0.34)} />
      <path data-draw pathLength={1} d={g.links} {...line(IV, 0.7, 0.22)} />
      {g.groups.map((grp, i) => (
        <g key={i} data-pop fill={IV} fillOpacity="0.7">
          {grp.map((p, j) => (
            <circle key={j} cx={p.x} cy={p.y} r={1.9} />
          ))}
        </g>
      ))}

      {/* the sweeping detector beam */}
      <g data-pop>
        <g style={{ transformOrigin: "200px 246px" }} className="motion-safe:animate-[spin-slow_10s_linear_infinite]">
          <path d={`M200 246 L200 56 A190 190 0 0 1 ${round(200 + 190 * Math.sin(0.72))} ${round(246 - 190 * Math.cos(0.72))} Z`} fill={`url(#${id}-sweep)`} />
          <line x1="200" y1="246" x2="200" y2="56" stroke={AMB} strokeOpacity="0.7" strokeWidth="1" />
        </g>
      </g>

      {/* the anomalous cluster */}
      <circle data-draw pathLength={1} cx={g.cl.x} cy={g.cl.y} r={40} {...line(AM, 1, 0.85)} strokeDasharray="3 4" />
      <path data-draw pathLength={1} d={g.clusterLinks} {...line(AM, 1, 0.7)} />
      <g data-pop>
        <circle cx={g.cl.x} cy={g.cl.y} r={46} fill={`url(#${id}-glow)`} />
        {g.cluster.map((c, i) => (
          <g key={i}>
            <circle cx={c.x} cy={c.y} r={8} fill="none" stroke={AMB} strokeOpacity="0.6" />
            <circle cx={c.x} cy={c.y} r={3.2} fill={AMB} />
          </g>
        ))}
        <text x={g.cl.x + 46} y={g.cl.y - 36} fontSize="8.5" letterSpacing="1.6" fill={AMB} fontFamily={MONO}>
          ANOMALY
        </text>
      </g>

      {/* the instrument: a small dome and mast at the centre */}
      <g data-pop>
        <circle cx={g.C.x} cy={g.C.y} r={14} fill="#0a1428" stroke={IV} strokeOpacity="0.5" />
        <path d={`M${g.C.x - 8} ${g.C.y + 3} A8 8 0 0 1 ${g.C.x + 8} ${g.C.y + 3} Z`} fill="none" stroke={AMB} strokeOpacity="0.9" />
        <line x1={g.C.x} y1={g.C.y - 5} x2={g.C.x} y2={g.C.y - 11} stroke={AMB} />
      </g>

      {/* weather signal along the base */}
      <path data-draw pathLength={1} d={g.wave} {...line(IV, 1, 0.5)} />
      <path data-draw pathLength={1} d={g.spike} {...line(AMB, 1.6, 1)} />
      <g data-pop fontFamily={MONO} fontSize="8" letterSpacing="1.6" fill="#929db0">
        <text x="28" y="456">STATION SIGNAL</text>
        <text x="372" y="456" textAnchor="end" fill={AMB}>
          SPIKE
        </text>
      </g>
    </svg>
  );
}

/* ---- 02 · forecast field ------------------------------------------------ */

function ForecastArt({ id }: { id: string }) {
  const g = useMemo(() => {
    const r = seeded(`${id}-fc`);
    const N = 21;
    const x0 = 64;
    const y0 = 414;
    const main = Array.from({ length: N }, (_, i) => {
      const t = i / (N - 1);
      return { t, x: x0 + t * 272, y: y0 - t * 306 + Math.sin(t * 3.2) * 24 };
    });
    const spread = (t: number) => Math.pow(t, 1.2) * 132;
    const member = (f: number) => main.map((p) => ({ x: round(p.x - f * spread(p.t) * 0.38), y: round(p.y + f * spread(p.t)) }));
    const toPath = (pts: { x: number; y: number }[]) => pts.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join(" ");
    const fs = [-1, -0.78, -0.55, -0.3, -0.08, 0.16, 0.4, 0.62, 0.84, 1].map((f) => f + (r() - 0.5) * 0.06);
    const upper = member(-1.08);
    const lower = member(1.08);
    const field = `${toPath(upper)} ${lower
      .slice()
      .reverse()
      .map((p) => `L${p.x} ${p.y}`)
      .join(" ")} Z`;
    const risk = main[13];
    const nodes = main.filter((_, i) => i % 2 === 0);
    return {
      main: toPath(main.map((p) => ({ x: round(p.x), y: round(p.y) }))),
      members: fs.map((f) => toPath(member(f))),
      field,
      risk,
      nodes,
      end: main[N - 1],
      contours: [0, 1, 2, 3, 4, 5].map((k) => blobPath(risk.x, risk.y, 26 + k * 23, 20 + k * 17, 0.5 + k * 0.55, 0.11)),
      axis: Array.from({ length: 11 }, (_, i) => x0 + (i / 10) * 272),
    };
  }, [id]);

  return (
    <svg viewBox="0 0 400 500" className="absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <radialGradient id={`${id}-risk`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor={AMB} stopOpacity="0.55" />
          <stop offset="0.6" stopColor={AM} stopOpacity="0.14" />
          <stop offset="1" stopColor={AM} stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* probability contours */}
      <g data-pop>
        {g.contours.slice(0, 4).map((d, i) => (
          <path key={i} d={d} fill={AM} fillOpacity={0.018 + i * 0.016} stroke="none" />
        ))}
      </g>
      {g.contours.map((d, i) => (
        <path key={i} data-draw pathLength={1} d={d} {...line(i < 3 ? AMB : IV, 0.8, i < 3 ? 0.4 : 0.14)} />
      ))}
      {/* uncertainty field + the members of the ensemble */}
      <path data-pop d={g.field} fill={AM} fillOpacity="0.1" stroke={AM} strokeOpacity="0.25" strokeWidth="0.8" />
      {g.members.map((d, i) => (
        <path key={i} data-draw pathLength={1} d={d} {...line(IV, 0.9, 0.3)} />
      ))}
      {/* the projected route */}
      <path data-draw pathLength={1} d={g.main} {...line(AMB, 2, 0.95)} />
      <g data-pop>
        {g.nodes.map((p, i) => (
          <circle key={i} cx={round(p.x)} cy={round(p.y)} r={i === 0 || i === g.nodes.length - 1 ? 3.6 : 2.2} fill={i === g.nodes.length - 1 ? AMB : IV} />
        ))}
      </g>
      {/* the risk zone */}
      <g data-pop>
        <circle cx={round(g.risk.x)} cy={round(g.risk.y)} r={54} fill={`url(#${id}-risk)`} />
      </g>
      <circle data-draw pathLength={1} cx={round(g.risk.x)} cy={round(g.risk.y)} r={26} {...line(AMB, 1.1, 0.9)} strokeDasharray="3 4" />
      <g data-pop fontFamily={MONO} fontSize="8.5" letterSpacing="1.6">
        <text x={round(g.risk.x + 32)} y={round(g.risk.y - 26)} fill={AMB}>
          RISK ZONE
        </text>
      </g>
      {/* lead-time axis */}
      <path data-draw pathLength={1} d={`M64 446 H336 ${g.axis.map((x) => `M${round(x)} 442 V450`).join(" ")}`} {...line(IV, 0.8, 0.4)} />
      <g data-pop fontFamily={MONO} fontSize="8" letterSpacing="1.4" fill="#929db0" textAnchor="middle">
        <text x={g.axis[0]} y="464">D1</text>
        <text x={g.axis[4]} y="464">D5</text>
        <text x={g.axis[10]} y="464">D10</text>
        <text x="200" y="484" fill="#657286">LEAD TIME</text>
      </g>
    </svg>
  );
}

/* ---- 03 · retrieval archive --------------------------------------------- */

function hex(cx: number, cy: number, r: number) {
  return Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 6;
    return `${i ? "L" : "M"}${round(cx + Math.cos(a) * r)} ${round(cy + Math.sin(a) * r)}`;
  }).join(" ") + " Z";
}

function Doc({ x, y, label }: { x: number; y: number; label: string }) {
  return (
    <g transform={`translate(${x - 17} ${y - 22})`}>
      <path d="M0 0 H25 L34 9 V44 H0 Z" fill="#0a1428" stroke={IV} strokeOpacity="0.55" />
      <path d="M25 0 V9 H34" fill="none" stroke={IV} strokeOpacity="0.55" />
      <path d="M7 19 H27 M7 26 H27 M7 33 H19" stroke={IV} strokeOpacity="0.3" />
      <text x="17" y="60" textAnchor="middle" fontSize="8" letterSpacing="1.4" fill="#929db0" fontFamily={MONO}>
        {label}
      </text>
    </g>
  );
}

function ArchiveArt({ id }: { id: string }) {
  const g = useMemo(() => {
    const r = seeded(`${id}-ar`);
    const C = { x: 200, y: 250 };
    const node = (deg: number, rad = 118) => ({ x: round(C.x + Math.cos((deg * Math.PI) / 180) * rad), y: round(C.y + Math.sin((deg * Math.PI) / 180) * rad) });
    const wf = [
      { ...node(-90), label: "RETRIEVE" },
      { ...node(30), label: "TOOL CALL" },
      { ...node(150), label: "HANDOFF" },
    ];
    const sats = Array.from({ length: 16 }, (_, i) => {
      const a = (i / 16) * Math.PI * 2 + r() * 0.3;
      const d = 158 + r() * 24;
      return { x: round(C.x + Math.cos(a) * d), y: round(C.y + Math.sin(a) * d) };
    }).filter((p) => p.x > 18 && p.x < 382 && p.y > 18 && p.y < 482);
    let satLinks = "";
    sats.forEach((p, i) => {
      const q = sats[(i + 1) % sats.length];
      if (Math.hypot(p.x - q.x, p.y - q.y) < 90) satLinks += `M${p.x} ${p.y} L${q.x} ${q.y} `;
    });
    const docs = [
      { x: 60, y: 88, label: "PDF", to: wf[0] },
      { x: 340, y: 88, label: "MD", to: wf[0] },
      { x: 60, y: 412, label: "TXT", to: wf[2] },
      { x: 340, y: 412, label: "JSON", to: wf[1] },
    ];
    return { C, wf, sats, satLinks, docs };
  }, [id]);

  return (
    <svg viewBox="0 0 400 500" className="absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <radialGradient id={`${id}-core`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor={AMB} stopOpacity="0.6" />
          <stop offset="0.45" stopColor={AM} stopOpacity="0.16" />
          <stop offset="1" stopColor={AM} stopOpacity="0" />
        </radialGradient>
      </defs>
      <path data-draw pathLength={1} d={g.satLinks} {...line(IV, 0.7, 0.16)} />
      <g data-pop fill={IV} fillOpacity="0.55">
        {g.sats.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={1.9} />
        ))}
      </g>
      {[118, 76, 44].map((rad, i) => (
        <circle key={rad} data-draw pathLength={1} cx={g.C.x} cy={g.C.y} r={rad} {...line(IV, 0.8, 0.18)} strokeDasharray={i === 0 ? "2 5" : undefined} />
      ))}

      {/* retrieval pathways: documents flow into the workflow */}
      {g.docs.map((d, i) => (
        <path key={i} data-draw pathLength={1} d={`M${d.x} ${d.y + (d.y < 250 ? 22 : -22)} Q${(d.x + d.to.x) / 2 + (d.x < 200 ? -10 : 10)} ${(d.y + d.to.y) / 2} ${d.to.x} ${d.to.y}`} {...line(AM, 1, 0.55)} />
      ))}
      {/* conversation in and out of the agent */}
      <path data-draw pathLength={1} d={`M72 250 L${g.C.x - 44} 250`} {...line(IV, 1, 0.5)} />
      <path data-draw pathLength={1} d={`M${g.C.x + 44} 250 L328 250`} {...line(IV, 1, 0.5)} />
      {g.wf.map((w, i) => (
        <path key={i} data-draw pathLength={1} d={`M${g.C.x} ${g.C.y} L${w.x} ${w.y}`} {...line(AMB, 1.2, 0.8)} />
      ))}
      <g data-pop>
        {g.wf.map((w, i) => (
          <path key={i} d={`M${g.C.x} ${g.C.y} L${w.x} ${w.y}`} {...line(AMB, 1.6, 0.9)} strokeDasharray="1.5 9" strokeLinecap="round" className="motion-safe:animate-[route_1.8s_linear_infinite]" />
        ))}
      </g>

      {/* document glyphs */}
      <g data-pop>
        {g.docs.map((d, i) => (
          <Doc key={i} x={d.x} y={d.y} label={d.label} />
        ))}
      </g>

      {/* chat bubbles at either end of the conversation */}
      <g data-pop>
        <g transform="translate(22 232)">
          <path d="M8 0 H42 A8 8 0 0 1 50 8 V26 A8 8 0 0 1 42 34 H18 L8 42 V34 A8 8 0 0 1 0 26 V8 A8 8 0 0 1 8 0 Z" fill="#0a1428" stroke={IV} strokeOpacity="0.6" />
          <path d="M11 13 H39 M11 21 H30" stroke={IV} strokeOpacity="0.35" />
        </g>
        <g transform="translate(328 232)">
          <path d="M8 0 H42 A8 8 0 0 1 50 8 V26 A8 8 0 0 1 42 34 H42 V42 L32 34 H8 A8 8 0 0 1 0 26 V8 A8 8 0 0 1 8 0 Z" fill="#0a1428" stroke={AMB} strokeOpacity="0.75" />
          <path d="M11 13 H39 M11 21 H30" stroke={AMB} strokeOpacity="0.5" />
        </g>
      </g>

      {/* workflow nodes */}
      <g data-pop fontFamily={MONO} fontSize="8" letterSpacing="1.5" textAnchor="middle">
        {g.wf.map((w, i) => (
          <g key={i}>
            <path d={hex(w.x, w.y, 17)} fill="#0a1428" stroke={AMB} strokeOpacity="0.85" />
            <circle cx={w.x} cy={w.y} r="2.6" fill={AMB} />
            <text x={w.x} y={w.y + (i === 0 ? -26 : 34)} fill="#929db0">
              {w.label}
            </text>
          </g>
        ))}
      </g>

      {/* the one illuminated intelligence node */}
      <g data-pop>
        <circle cx={g.C.x} cy={g.C.y} r={92} fill={`url(#${id}-core)`} />
        <circle cx={g.C.x} cy={g.C.y} r={22} fill="#0a1428" stroke={AMB} strokeOpacity="0.9" />
        <circle cx={g.C.x} cy={g.C.y} r={8} fill={AMB} />
      </g>
    </svg>
  );
}

/* ---- fallback for projects without a bespoke illustration --------------- */

function RouteArt({ id }: { id: string }) {
  const g = useMemo(() => {
    const r = seeded(`${id}-rt`);
    const pts = Array.from({ length: 7 }, (_, i) => ({ x: round(60 + r() * 280), y: round(440 - i * 66 + (r() - 0.5) * 24) }));
    return {
      pts,
      path: pts.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join(" "),
      contours: [0, 1, 2, 3, 4].map((k) => blobPath(220, 230, 40 + k * 32, 34 + k * 28, 0.4 + k * 0.7, 0.12)),
    };
  }, [id]);
  return (
    <svg viewBox="0 0 400 500" className="absolute inset-0 h-full w-full" aria-hidden>
      {g.contours.map((d, i) => (
        <path key={i} data-draw pathLength={1} d={d} {...line(IV, 0.8, 0.14)} />
      ))}
      <path data-draw pathLength={1} d={g.path} {...line(AMB, 1.6, 0.9)} />
      <g data-pop>
        {g.pts.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={i === g.pts.length - 1 ? 5 : 2.6} fill={i === g.pts.length - 1 ? AMB : IV} />
        ))}
      </g>
    </svg>
  );
}

export function ArtifactArt({ project }: { project: Project }) {
  const id = `art-${project.id}`;
  switch (project.cover) {
    case "stations":
      return <ObservatoryArt id={id} />;
    case "forecast":
      return <ForecastArt id={id} />;
    case "agent":
      return <ArchiveArt id={id} />;
    default:
      return <RouteArt id={id} />;
  }
}

/* =========================================================================
 * The sealed plate: two engraved shutters that part along a seam of light.
 * ====================================================================== */

function Engraving({ side }: { side: "left" | "right" }) {
  const t = useMemo(() => ticks(200, 250, 158, 120, 10, 5, 10), []);
  return (
    <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" className={`absolute top-0 h-full w-[200%] ${side === "left" ? "left-0" : "right-0"}`} aria-hidden>
      <rect width="400" height="500" fill="#0b1629" />
      <circle cx="200" cy="250" r="150" {...line(IV, 1, 0.16)} />
      <circle cx="200" cy="250" r="118" {...line(IV, 0.8, 0.1)} strokeDasharray="2 6" />
      <circle cx="200" cy="250" r="62" {...line(IV, 0.8, 0.1)} />
      <path d={t} {...line(AM, 0.8, 0.4)} />
      <path d="M200 70 V430 M20 250 H380" {...line(IV, 0.8, 0.08)} />
      <path d="M200 74 l-5 12 h10 z" fill={AM} fillOpacity="0.6" />
    </svg>
  );
}

export function ArtifactPlate({ project, index, total }: { project: Project; index: number; total: number }) {
  return (
    <figure className="m-0">
      <div data-art className="relative aspect-[4/5] w-full overflow-hidden border border-line-strong bg-[radial-gradient(120%_90%_at_50%_30%,#101c33_0%,#0a1428_70%)] shadow-[0_40px_80px_-40px_rgb(0_0_0/0.9)]">
        <ArtifactArt project={project} />
        {/* shutters: invisible until the sequence initialises, so no-JS and reduced-motion see the artwork */}
        <div data-shutter="l" className="invisible absolute inset-y-0 left-0 w-1/2 overflow-hidden border-r border-amber/20">
          <Engraving side="left" />
        </div>
        <div data-shutter="r" className="invisible absolute inset-y-0 right-0 w-1/2 overflow-hidden">
          <Engraving side="right" />
        </div>
        <span data-seam aria-hidden className="invisible absolute inset-y-0 left-1/2 -ml-px w-0.5 bg-[linear-gradient(to_bottom,transparent,#f0b973_20%,#f0b973_80%,transparent)] shadow-[0_0_18px_4px_rgb(240_185_115/0.55)]" />
        <div aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center">
          <span data-latch className="invisible grid size-12 place-items-center rounded-full border border-amber/70 bg-night text-amber shadow-[0_0_24px_rgb(228_162_83/0.45)]">
            <StarMark className="size-4" />
          </span>
        </div>
        {/* registration corners */}
        <span aria-hidden className="pointer-events-none absolute inset-2">
          <span className="absolute left-0 top-0 size-3 border-l border-t border-amber/50" />
          <span className="absolute right-0 top-0 size-3 border-r border-t border-amber/50" />
          <span className="absolute bottom-0 left-0 size-3 border-b border-l border-amber/50" />
          <span className="absolute bottom-0 right-0 size-3 border-b border-r border-amber/50" />
        </span>
      </div>
      <figcaption className="mono mt-3 flex items-center justify-between text-mist-dim">
        <span>Fig. {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}</span>
        <span>Conceptual illustration</span>
      </figcaption>
    </figure>
  );
}
