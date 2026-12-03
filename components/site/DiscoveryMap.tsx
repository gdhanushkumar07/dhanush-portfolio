"use client";

import { useMemo, type KeyboardEvent } from "react";
import type { Project } from "@/lib/content";
import { DMAP_H, DMAP_W, blobPath, joinSegments, segments, type DiscoveryRoute } from "./journeyModel";
import { round, seeded } from "./primitives";

const IV = "#f2ebdd";
const AM = "#e4a253";
const AMB = "#f0b973";

/** Symbolic landmark for each kind of discovery, drawn around (0,0). */
function Landmark({ cover }: { cover: Project["cover"] }) {
  const s = { fill: "#0a1428", stroke: IV, strokeWidth: 1.4, strokeLinejoin: "round" as const };
  if (cover === "stations") {
    // weather observatory: dome, mast and radar arcs
    return (
      <g {...s}>
        <ellipse cx="0" cy="15" rx="21" ry="5" />
        <path d="M-13 14 A13 13 0 0 1 13 14 Z" />
        <path d="M-1.5 1 V-9" fill="none" />
        <path d="M-9 -13 A13 13 0 0 1 9 -13" fill="none" stroke={AMB} />
        <path d="M-15 -18 A21 21 0 0 1 15 -18" fill="none" stroke={AMB} strokeOpacity="0.6" />
      </g>
    );
  }
  if (cover === "forecast") {
    // forecast outpost: a hut with a pennant mast on a contour ring
    return (
      <g {...s}>
        <ellipse cx="0" cy="15" rx="22" ry="6" fill="none" strokeOpacity="0.5" />
        <path d="M-13 14 V1 L0 -10 L13 1 V14 Z" />
        <path d="M-3 14 V6 H3 V14" fill="none" />
        <path d="M13 -2 V-24 M13 -24 L25 -19 L13 -14" fill="none" stroke={AMB} />
      </g>
    );
  }
  if (cover === "agent") {
    // retrieval archive: stacked documents joined to a node
    return (
      <g {...s}>
        <rect x="-8" y="-17" width="22" height="28" />
        <rect x="-14" y="-11" width="22" height="28" />
        <path d="M-9 -2 H3 M-9 4 H3 M-9 10 H-1" fill="none" strokeOpacity="0.5" />
        <circle cx="17" cy="-17" r="5" fill={AMB} stroke="none" />
        <path d="M14 -13 L8 -6" fill="none" stroke={AMB} />
      </g>
    );
  }
  return <path d="M0 -16 L14 0 L0 16 L-14 0 Z" {...s} />;
}

function Mountain({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g fill="rgb(242 235 221 / 0.035)" stroke="rgb(242 235 221 / 0.2)" strokeWidth="0.9" strokeLinejoin="round">
      <path d={`M${x - 34 * s} ${y} L${x - 10 * s} ${y - 40 * s} L${x} ${y - 30 * s} L${x + 16 * s} ${y - 54 * s} L${x + 46 * s} ${y} Z`} />
      <path d={`M${x + 16 * s} ${y - 54 * s} L${x + 6 * s} ${y - 6 * s} M${x - 10 * s} ${y - 40 * s} L${x - 14 * s} ${y - 12 * s}`} fill="none" strokeOpacity="0.12" />
    </g>
  );
}

function Trail() {
  return <path d="M-10 12 L0 -10 L10 12 Z" fill="#0a1428" stroke={AM} strokeWidth="1.3" strokeLinejoin="round" />;
}

interface Props {
  route: DiscoveryRoute;
  /** Goes to a discovery: scrolls to it and activates it. */
  onSelect: (projectIndex: number) => void;
}

export function DiscoveryMap({ route, onSelect }: Props) {
  const total = route.stops.length;
  const segs = useMemo(() => segments(route.points), [route]);
  const full = useMemo(() => joinSegments(segs), [segs]);

  const deco = useMemo(() => {
    const r = seeded("dmap-deco");
    const clusters = [
      { x: 424, y: 150, n: 6, rx: 18, ry: 13, step: 19 },
      { x: 92, y: 470, n: 5, rx: 22, ry: 16, step: 20 },
      { x: 440, y: 612, n: 4, rx: 20, ry: 15, step: 20 },
      { x: 70, y: 218, n: 3, rx: 22, ry: 16, step: 20 },
      { x: 248, y: 388, n: 3, rx: 16, ry: 11, step: 17 },
    ];
    const contours = clusters.flatMap((c, ci) => {
      const ph = r() * 6;
      return Array.from({ length: c.n }, (_, k) => blobPath(c.x, c.y, c.rx + k * c.step * 1.25, c.ry + k * c.step, ph + k * 0.5 + ci, 0.12));
    });
    const forests = [
      { x: 40, y: 540, w: 170, h: 120, n: 34 },
      { x: 330, y: 360, w: 150, h: 70, n: 16 },
      { x: 36, y: 262, w: 80, h: 60, n: 10 },
      { x: 300, y: 560, w: 180, h: 100, n: 22 },
    ];
    const trees = forests.flatMap((f) => Array.from({ length: f.n }, () => ({ x: round(f.x + r() * f.w), y: round(f.y + r() * f.h), s: round(0.7 + r() * 0.7) })));
    return { contours, trees };
  }, []);

  const stopKey = (k: number) => (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelect(k);
    }
  };

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div data-dmap className="flex h-full min-h-0 flex-col border border-hair bg-[radial-gradient(120%_90%_at_60%_20%,#0d1a33_0%,#08111f_80%)] shadow-[0_40px_80px_-40px_rgb(0_0_0/0.9)]">
      <div className="mono flex items-center justify-between px-4 pt-3.5 text-mist-dim">
        <span>Region chart · Sheet 02</span>
        <span>N 17°41′ · E 78°18′</span>
      </div>

      <div className="relative mt-2 min-h-0 flex-1">
        <svg viewBox={`0 0 ${DMAP_W} ${DMAP_H}`} preserveAspectRatio="xMidYMid meet" className="absolute inset-0 h-full w-full overflow-visible" role="group" aria-label={`Expedition chart showing ${total} projects`}>
          <defs>
            <mask id="dm-reveal" maskUnits="userSpaceOnUse" x="-20" y="-20" width={DMAP_W + 40} height={DMAP_H + 40}>
              <path data-droute d={full} fill="none" stroke="#fff" strokeWidth="14" strokeLinecap="round" />
            </mask>
            <radialGradient id="dm-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0" stopColor={AMB} stopOpacity="0.5" />
              <stop offset="0.55" stopColor={AM} stopOpacity="0.14" />
              <stop offset="1" stopColor={AM} stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* sheet frame, graticule and coordinates */}
          <g data-dbase>
            <rect x="6" y="6" width={DMAP_W - 12} height={DMAP_H - 12} fill="none" stroke={IV} strokeOpacity="0.14" />
            <rect x="12" y="12" width={DMAP_W - 24} height={DMAP_H - 24} fill="none" stroke={IV} strokeOpacity="0.06" />
            {Array.from({ length: 9 }, (_, i) => (
              <line key={`gx${i}`} x1={(i + 1) * 52} y1="12" x2={(i + 1) * 52} y2={DMAP_H - 12} stroke={IV} strokeOpacity="0.03" />
            ))}
            {Array.from({ length: 12 }, (_, i) => (
              <line key={`gy${i}`} x1="12" y1={(i + 1) * 54} x2={DMAP_W - 12} y2={(i + 1) * 54} stroke={IV} strokeOpacity="0.03" />
            ))}
            {Array.from({ length: 19 }, (_, i) => (
              <line key={`tx${i}`} x1={12 + i * 26.7} y1="12" x2={12 + i * 26.7} y2={i % 3 ? 17 : 22} stroke={IV} strokeOpacity="0.3" />
            ))}
            <g fontSize="9" letterSpacing="1.4" fill="#657286" fontFamily="var(--font-mono)">
              <text x="132" y="34">78°10′E</text>
              <text x="292" y="34">78°20′E</text>
              <text x="30" y="296" transform="rotate(-90 30 296)">17°50′N</text>
              <text x="30" y="496" transform="rotate(-90 30 496)">17°30′N</text>
            </g>
          </g>

          {/* topography */}
          <g data-dbase fill="none" stroke={IV} strokeOpacity="0.09">
            {deco.contours.map((d, i) => (
              <path key={i} d={d} />
            ))}
          </g>
          <g data-dbase>
            <path d="M532 236 C 440 290 410 372 318 404 S 150 452 -12 530" fill="none" stroke="rgb(120 150 210)" strokeOpacity="0.07" strokeWidth="8" strokeLinecap="round" />
            <path d="M532 236 C 440 290 410 372 318 404 S 150 452 -12 530" fill="none" stroke="rgb(140 170 230)" strokeOpacity="0.34" strokeWidth="1.4" strokeDasharray="1 5" strokeLinecap="round" />
            <Mountain x={412} y={122} s={1.3} />
            <Mountain x={462} y={150} s={0.9} />
            <Mountain x={348} y={104} s={0.8} />
            <Mountain x={78} y={348} s={1} />
            <Mountain x={116} y={364} s={0.7} />
            {deco.trees.map((t, i) => (
              <path key={i} d={`M${t.x} ${round(t.y - 7 * t.s)} L${round(t.x + 3.6 * t.s)} ${t.y} L${round(t.x - 3.6 * t.s)} ${t.y} Z`} fill={IV} fillOpacity="0.12" />
            ))}
          </g>

          {/* compass rose */}
          <g data-dbase transform="translate(70 84)">
            <circle r="38" fill="#08111f" fillOpacity="0.7" stroke={IV} strokeOpacity="0.22" />
            <circle r="30" fill="none" stroke={IV} strokeOpacity="0.1" strokeDasharray="1 3" />
            {Array.from({ length: 36 }, (_, i) => {
              const a = (i / 36) * Math.PI * 2;
              const l = i % 9 === 0 ? 8 : 4;
              return <line key={i} x1={round(Math.sin(a) * 38)} y1={round(-Math.cos(a) * 38)} x2={round(Math.sin(a) * (38 - l))} y2={round(-Math.cos(a) * (38 - l))} stroke={IV} strokeOpacity="0.35" strokeWidth="0.8" />;
            })}
            <text y="-18" textAnchor="middle" fontSize="11" fill={AM} fontFamily="var(--font-display)">N</text>
            <g data-dneedle>
              <path d="M0 -26 L5 0 L-5 0 Z" fill={AM} />
              <path d="M0 26 L5 0 L-5 0 Z" fill={IV} fillOpacity="0.3" />
            </g>
            <circle r="3" fill="#08111f" stroke={IV} strokeWidth="0.9" />
          </g>

          {/* the whole route, faint: unexplored ground */}
          <path d={full} fill="none" stroke={IV} strokeOpacity="0.2" strokeWidth="1.3" strokeDasharray="2 7" strokeLinecap="round" />
          {/* the travelled route: dotted gold, revealed through the mask */}
          <path d={full} fill="none" stroke={AMB} strokeWidth="3.2" strokeDasharray="0.5 8.5" strokeLinecap="round" mask="url(#dm-reveal)" style={{ filter: "drop-shadow(0 0 4px rgb(240 185 115 / 0.65))" }} />
          {segs.map((d, i) => (
            <path key={i} data-dseg={i} d={d} fill="none" stroke="none" />
          ))}

          {/* trailhead */}
          <g transform={`translate(${route.trail.x} ${route.trail.y})`}>
            <Trail />
            <text x="18" y="6" fontSize="15" fill={IV} fillOpacity="0.8" fontFamily="var(--font-display)">Trailhead</text>
          </g>

          {/* discoveries */}
          {route.stops.map((st, k) => {
            const left = st.x > DMAP_W / 2;
            return (
              <g
                key={st.key}
                data-dwp={k}
                className="group cursor-pointer outline-none"
                transform={`translate(${st.x} ${st.y})`}
                role="button"
                tabIndex={0}
                aria-label={`Go to project ${k + 1} of ${total}: ${st.title}`}
                onClick={() => onSelect(k)}
                onKeyDown={stopKey(k)}
              >
                <circle r="46" fill="transparent" />
                <circle r="42" fill="none" strokeWidth="1.5" className="stroke-transparent group-focus-visible:stroke-amber" />
                <g data-glow style={{ opacity: 0 }}>
                  <circle r="62" fill="url(#dm-glow)" />
                  <circle r="34" fill="none" stroke={AMB} strokeOpacity="0.55" />
                </g>
                <g data-sym style={{ opacity: 0.55 }}>
                  <Landmark cover={st.cover} />
                </g>
                <g data-lab textAnchor={left ? "end" : "start"} style={{ opacity: 0.55 }} transform={`translate(${left ? -36 : 36} 0)`}>
                  <text y="-7" fontSize="10" letterSpacing="2" fill={AMB} fontFamily="var(--font-mono)">
                    PROJECT {pad(k + 1)} / {pad(total)}
                  </text>
                  <text y="14" fontSize="19" fill={IV} fontFamily="var(--font-display)">
                    {st.title}
                  </text>
                </g>
              </g>
            );
          })}

          {/* onward */}
          <g transform={`translate(${route.exit.x} ${route.exit.y})`} data-dexit>
            <path d="M0 -12 L3.2 -3.2 L12 0 L3.2 3.2 L0 12 L-3.2 3.2 L-12 0 L-3.2 -3.2 Z" fill={IV} fillOpacity="0.5" />
            <text x="20" y="5" fontSize="15" fill={IV} fillOpacity="0.8" fontFamily="var(--font-display)">Onward</text>
          </g>

          {/* scale */}
          <g data-dbase transform={`translate(${DMAP_W - 110} ${DMAP_H - 26})`} fontFamily="var(--font-mono)" fontSize="8.5" fill="#657286" letterSpacing="1.4">
            <path d="M0 0 H72 M0 -4 V4 M36 -3 V3 M72 -4 V4" stroke={IV} strokeOpacity="0.4" fill="none" />
            <text y="-9">1 : 250K</text>
          </g>

          {/* the explorer */}
          <g data-dmarker transform={`translate(${route.trail.x} ${route.trail.y})`}>
            <circle r="22" fill="rgb(228 162 83 / 0.14)" />
            <circle r="11" fill="none" stroke={AMB} strokeOpacity="0.85" style={{ transformBox: "fill-box", transformOrigin: "center" }} className="motion-safe:animate-[ping-ring_2.4s_ease-out_infinite]" />
            <circle r="6" fill={AMB} stroke="#070f20" strokeWidth="2" />
          </g>
        </svg>
      </div>

      <div className="px-4 pb-3.5 pt-2">
        <div className="h-px w-full bg-hair">
          <div data-dbar className="h-px origin-left bg-amber" style={{ transform: "scaleX(0)" }} />
        </div>
        <p className="mono mt-3 flex items-center justify-between gap-4 text-mist-dim">
          <span className="min-w-0 truncate">
            Project <span data-dhud-idx className="text-amber">{pad(0)}</span> / {pad(total)} · <span data-dhud-name className="text-ivory">Trailhead</span>
          </span>
          <span className="shrink-0">
            <span data-dhud-pct className="text-ivory">0</span>% surveyed
          </span>
        </p>
      </div>
    </div>
  );
}
