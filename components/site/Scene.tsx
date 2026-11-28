"use client";

import { useId, useMemo } from "react";
import { round, seeded } from "./primitives";

/* -------------------------------------------------------------------------
 * Night sky: three star layers at different depths, a faint milky band,
 * clouds and thin orbital lines. Pure SVG/CSS, deterministic for SSR.
 * ---------------------------------------------------------------------- */

function StarLayer({ seed, count, size: [min, max], opacity: [omin, omax], twinkle = 0, maxY = 82 }: {
  seed: string;
  count: number;
  size: [number, number];
  opacity: [number, number];
  twinkle?: number;
  maxY?: number;
}) {
  const stars = useMemo(() => {
    const r = seeded(seed);
    return Array.from({ length: count }, () => {
      const y = r() * maxY;
      return {
        x: round(r() * 100),
        y: round(y),
        s: round(min + r() * (max - min)),
        o: round((omin + r() * (omax - omin)) * (1 - (y / maxY) * 0.45)),
        t: r() < twinkle,
        d: round(r() * 7),
      };
    });
  }, [seed, count, min, max, omin, omax, twinkle, maxY]);
  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full">
      {stars.map((s, i) => (
        <circle key={i} cx={`${s.x}%`} cy={`${s.y}%`} r={s.s} fill="#f2ebdd" opacity={s.o} className={s.t ? "animate-twinkle" : undefined} style={s.t ? { animationDelay: `${s.d}s` } : undefined} />
      ))}
    </svg>
  );
}

function BrightStars({ seed }: { seed: string }) {
  const stars = useMemo(() => {
    const r = seeded(seed);
    return Array.from({ length: 9 }, () => ({ x: round(4 + r() * 92), y: round(4 + r() * 55), s: round(5 + r() * 5), d: round(r() * 6) }));
  }, [seed]);
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {stars.map((s, i) => (
        <svg key={i} viewBox="0 0 20 20" className="absolute animate-twinkle" style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s * 2, height: s.s * 2, animationDelay: `${s.d}s`, animationDuration: "7s" }}>
          <path d="M10 0 L10.6 9.4 L20 10 L10.6 10.6 L10 20 L9.4 10.6 L0 10 L9.4 9.4 Z" fill="#f2ebdd" opacity="0.55" />
          <circle cx="10" cy="10" r="1.3" fill="#fff" />
        </svg>
      ))}
    </div>
  );
}

export function Moon({ className = "", id }: { className?: string; id?: string }) {
  return (
    <div id={id} aria-hidden className={`pointer-events-none ${className}`}>
      <div className="absolute left-1/2 top-1/2 size-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(242_235_221/0.13)_0%,rgb(242_235_221/0.04)_38%,transparent_70%)] max-sm:size-[200px]" />
      <div
        className="relative size-[88px] rounded-full max-sm:size-[46px]"
        style={{
          background: "radial-gradient(circle at 34% 30%, #fbf6ea 0%, #efe5cf 45%, #d9ccb0 100%)",
          boxShadow: "0 0 30px 6px rgb(242 235 221 / 0.28), 0 0 90px 24px rgb(242 235 221 / 0.1), inset -10px -8px 22px rgb(150 130 100 / 0.35)",
        }}
      >
        <span className="absolute left-[24%] top-[30%] size-[22%] rounded-full bg-[#cbbd9f]/45 blur-[1.5px]" />
        <span className="absolute left-[52%] top-[48%] size-[28%] rounded-full bg-[#cbbd9f]/35 blur-[2px]" />
        <span className="absolute left-[40%] top-[66%] size-[12%] rounded-full bg-[#cbbd9f]/40 blur-[1px]" />
      </div>
    </div>
  );
}

/** The sky layers. `moon` renders an inline moon (the journey uses its own animated one). */
export function NightSky({ seed = "sky", moon = true, fixed = false }: { seed?: string; moon?: boolean; fixed?: boolean }) {
  return (
    <div aria-hidden className={`pointer-events-none ${fixed ? "fixed" : "absolute"} inset-0 -z-10 overflow-hidden`}>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#040a17_0%,#071129_38%,#0b1a3d_68%,#102551_88%,#11285a_100%)]" />
      <div className="absolute -left-[10%] top-[8%] h-[38%] w-[120%] -rotate-[14deg] bg-[radial-gradient(50%_50%_at_50%_50%,rgb(150_170_225/0.07),transparent_70%)] blur-2xl" />
      <div data-sky-far className="absolute -inset-x-12 inset-y-0 motion-safe:animate-[sky-drift_140s_ease-in-out_infinite_alternate]">
        <StarLayer seed={`${seed}-far`} count={190} size={[0.35, 0.75]} opacity={[0.25, 0.55]} />
      </div>
      <div data-sky-mid className="absolute inset-0">
        <StarLayer seed={`${seed}-mid`} count={70} size={[0.7, 1.25]} opacity={[0.4, 0.85]} twinkle={0.3} />
        <BrightStars seed={`${seed}-bright`} />
      </div>
      {/* Thin cloud bands */}
      <div className="absolute left-[-20%] top-[30%] h-24 w-[70%] rounded-[50%] bg-[#1a2c55]/35 blur-3xl motion-safe:animate-[sky-drift_90s_ease-in-out_infinite_alternate]" />
      <div className="absolute right-[-15%] top-[52%] h-20 w-[60%] rounded-[50%] bg-[#1d3263]/30 blur-3xl motion-safe:animate-[sky-drift_120s_ease-in-out_infinite_alternate-reverse]" />
      <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 1440 900">
        <ellipse cx="1060" cy="380" rx="620" ry="240" fill="none" stroke="rgb(242 235 221 / 0.045)" transform="rotate(-12 1060 380)" />
        <ellipse cx="1060" cy="380" rx="780" ry="330" fill="none" stroke="rgb(242 235 221 / 0.03)" strokeDasharray="2 8" transform="rotate(-12 1060 380)" />
      </svg>
      {moon ? <Moon className="absolute right-[7%] top-[9%] max-sm:right-[7%] max-sm:top-[84px]" /> : null}
    </div>
  );
}

/* -------------------------------------------------------------------------
 * Landscape: far / mid / near ranges with pine silhouettes. Each layer is a
 * <g data-layer> so the hero can move them at different parallax speeds.
 * `camp` shows the campsite + fire; `beacon` shows the destination beacon.
 * ---------------------------------------------------------------------- */

function pine(x: number, base: number, h: number) {
  const w = h * 0.42;
  const t1 = base - h;
  return `M${round(x)} ${round(t1)} L${round(x + w * 0.42)} ${round(base - h * 0.62)} L${round(x + w * 0.26)} ${round(base - h * 0.62)} L${round(x + w * 0.62)} ${round(base - h * 0.28)} L${round(x + w * 0.38)} ${round(base - h * 0.28)} L${round(x + w * 0.78)} ${round(base)} L${round(x - w * 0.78)} ${round(base)} L${round(x - w * 0.38)} ${round(base - h * 0.28)} L${round(x - w * 0.62)} ${round(base - h * 0.28)} L${round(x - w * 0.26)} ${round(base - h * 0.62)} L${round(x - w * 0.42)} ${round(base - h * 0.62)} Z`;
}

function hillY(x: number, pts: [number, number][]) {
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    if (x >= x0 && x <= x1) {
      const t = (x - x0) / (x1 - x0);
      const s = t * t * (3 - 2 * t);
      return y0 + (y1 - y0) * s;
    }
  }
  return pts[pts.length - 1][1];
}

function forest(seed: string, ranges: [number, number][], ctrl: [number, number][], hMin: number, hMax: number, density: number) {
  const r = seeded(seed);
  const trees: string[] = [];
  for (const [a, b] of ranges) {
    for (let x = a; x < b; x += density * (0.6 + r() * 0.8)) {
      const h = hMin + r() * (hMax - hMin);
      trees.push(pine(x, hillY(x, ctrl) + 3, h));
    }
  }
  return trees.join(" ");
}

const FAR: [number, number][] = [[0, 170], [260, 132], [520, 150], [760, 112], [1040, 128], [1260, 104], [1440, 128]];
const MID: [number, number][] = [[0, 214], [220, 192], [470, 206], [720, 214], [980, 198], [1220, 180], [1440, 200]];
const NEAR: [number, number][] = [[0, 262], [260, 246], [560, 262], [720, 268], [900, 262], [1180, 240], [1440, 254]];
const PEAK: [number, number][] = [[0, 250], [300, 232], [560, 196], [720, 150], [880, 196], [1140, 232], [1440, 246]];

function hillPath(ctrl: [number, number][], bottom = 420) {
  let d = `M-40 ${ctrl[0][1]}`;
  for (let x = 0; x <= 1480; x += 20) d += ` L${x} ${round(hillY(Math.min(x, 1440), ctrl))}`;
  return `${d} L1480 ${bottom} L-40 ${bottom} Z`;
}

const EMBERS = [
  { x: -4, d: 0, dx: -10, dur: 3.4 },
  { x: 3, d: 0.9, dx: 8, dur: 2.9 },
  { x: 0, d: 1.7, dx: -4, dur: 3.8 },
  { x: 5, d: 2.4, dx: 14, dur: 3.1 },
  { x: -2, d: 3.1, dx: -12, dur: 3.6 },
  { x: 1, d: 0.4, dx: 4, dur: 4.2 },
];

function Defs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-far`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#13285a" />
        <stop offset="1" stopColor="#0d1d43" />
      </linearGradient>
      <linearGradient id={`${id}-mid`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0c1c3a" />
        <stop offset="1" stopColor="#0a1730" />
      </linearGradient>
      <linearGradient id={`${id}-near`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#09162a" />
        <stop offset="1" stopColor="#070f20" />
      </linearGradient>
      <linearGradient id={`${id}-mist`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2a4278" stopOpacity="0" />
        <stop offset="0.5" stopColor="#2a4278" stopOpacity="0.16" />
        <stop offset="1" stopColor="#2a4278" stopOpacity="0" />
      </linearGradient>
      <radialGradient id={`${id}-fire-ground`} cx="50%" cy="50%" r="50%">
        <stop offset="0" stopColor="#f0a24e" stopOpacity="0.42" />
        <stop offset="0.45" stopColor="#c46d2c" stopOpacity="0.14" />
        <stop offset="1" stopColor="#c46d2c" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-halo`} cx="50%" cy="50%" r="50%">
        <stop offset="0" stopColor="#f0b973" stopOpacity="0.24" />
        <stop offset="1" stopColor="#f0b973" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${id}-beam`} x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#f6c879" stopOpacity="0.3" />
        <stop offset="1" stopColor="#f6c879" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={`${id}-flame-outer`} x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#d9682a" />
        <stop offset="0.55" stopColor="#efa24a" />
        <stop offset="1" stopColor="#f6c879" stopOpacity="0.2" />
      </linearGradient>
      <linearGradient id={`${id}-flame-inner`} x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#fff1cc" />
        <stop offset="1" stopColor="#f8cf7e" stopOpacity="0.3" />
      </linearGradient>
      <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#e4a253" stopOpacity="0" />
        <stop offset="0.5" stopColor="#e4a253" stopOpacity="0.22" />
        <stop offset="1" stopColor="#e4a253" stopOpacity="0" />
      </linearGradient>
    </defs>
  );
}

function Campfire({ id, fx, fy }: { id: string; fx: number; fy: number }) {
  return (
    <>
      <ellipse cx={fx} cy={fy + 6} rx="190" ry="34" fill={`url(#${id}-fire-ground)`} className="motion-safe:animate-[glow-breathe_3s_ease-in-out_infinite]" />
      <g transform={`translate(${fx - 92} ${fy + 4})`}>
        <path d="M0 0 L22 -30 L44 0 Z" fill="#050b17" />
        <path d="M22 -30 L44 0" stroke="#e4a253" strokeOpacity="0.35" strokeWidth="1" />
        <path d="M17 0 L22 -11 L27 0 Z" fill="#e4a253" opacity="0.22" />
        <line x1="22" y1="-30" x2="22" y2="-35" stroke="#050b17" strokeWidth="1.5" />
      </g>
      <g transform={`translate(${fx + 78} ${fy + 4})`}>
        <line x1="0" y1="0" x2="0" y2="-26" stroke="#0b1424" strokeWidth="2" />
        <line x1="0" y1="-26" x2="6" y2="-26" stroke="#0b1424" strokeWidth="1.5" />
        <circle cx="6" cy="-22" r="2.2" fill="#f0b973" opacity="0.85" />
        <circle cx="6" cy="-22" r="7" fill="#f0b973" opacity="0.12" />
      </g>
      <g transform={`translate(${fx} ${fy})`}>
        <ellipse cx="0" cy="6" rx="18" ry="3.5" fill="#000" opacity="0.35" />
        {[-15, -9, 9, 15].map((x) => (
          <ellipse key={x} cx={x} cy="5" rx="3.2" ry="2.2" fill="#1b2232" />
        ))}
        <rect x="-15" y="1" width="30" height="4" rx="2" fill="#3a2414" transform="rotate(-14)" />
        <rect x="-15" y="1" width="30" height="4" rx="2" fill="#2d1c10" transform="rotate(14)" />
        <g style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }} className="motion-safe:animate-[flicker_1.6s_ease-in-out_infinite]">
          <path d="M0 3 C -11 -2 -9 -14 -3 -22 C -3 -14 2 -14 1 -26 C 9 -18 12 -6 0 3 Z" fill={`url(#${id}-flame-outer)`} />
        </g>
        <g style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }} className="motion-safe:animate-[flicker_1.1s_ease-in-out_infinite_reverse]">
          <path d="M0 2 C -5 -1 -5 -8 -1 -13 C 0 -8 3 -9 2 -15 C 6 -9 6 -2 0 2 Z" fill={`url(#${id}-flame-inner)`} />
        </g>
        {EMBERS.map((e, i) => (
          <circle
            key={i}
            cx={e.x}
            cy="-14"
            r={i % 2 ? 0.9 : 1.2}
            fill="#f6c879"
            className="motion-safe-only"
            style={{ transformBox: "fill-box", opacity: 0, animation: `ember ${e.dur}s ease-out ${e.d}s infinite`, ["--ember-x" as string]: `${e.dx}px` }}
          />
        ))}
      </g>
    </>
  );
}

function Beacon({ id, x, y }: { id: string; x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} data-beacon>
      <path d="M0 -60 L-190 -330 L190 -330 Z" fill={`url(#${id}-beam)`} opacity="0.6" />
      <circle cx="0" cy="-60" r="130" fill={`url(#${id}-halo)`} className="motion-safe:animate-[glow-breathe_3s_ease-in-out_infinite]" />
      <circle cx="0" cy="-60" r="60" fill={`url(#${id}-halo)`} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx="0" cy="-60" r="16" fill="none" stroke="#f6c879" strokeOpacity="0.6" style={{ transformBox: "fill-box", transformOrigin: "center", animationDelay: `${i * 1.3}s` }} className="motion-safe:animate-[ping-ring_3.9s_ease-out_infinite] opacity-0" />
      ))}
      <path d="M-10 2 L-5 -50 L5 -50 L10 2 Z" fill="#060d1b" />
      <path d="M-7 -20 L7 -20 M-6 -34 L6 -34" stroke="#e4a253" strokeOpacity="0.25" />
      <rect x="-7.5" y="-68" width="15" height="16" rx="1" fill="#0b1424" stroke="#e4a253" strokeOpacity="0.55" />
      <circle cx="0" cy="-60" r="4.5" fill="#fff1cc" />
      <path d="M-9 -68 L0 -77 L9 -68 Z" fill="#060d1b" />
    </g>
  );
}

export function Landscape({ className = "", variant = "camp" }: { className?: string; variant?: "camp" | "beacon" }) {
  const id = `ls${variant}${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const near = variant === "beacon" ? PEAK : NEAR;
  const paths = useMemo(
    () => ({
      far: hillPath(FAR),
      mid: hillPath(MID),
      near: hillPath(near),
      farTrees: forest("far", [[0, 380], [1000, 1440]], FAR, 7, 13, 9),
      midTrees: forest("mid", [[0, 520], [930, 1440]], MID, 12, 24, 12),
      nearTrees: forest(`near-${variant}`, [[-10, 330], [1130, 1450]], near, 26, 56, 17),
      nearSparse: forest(`near2-${variant}`, [[420, 560], [880, 1000]], near, 14, 22, 30),
      rim: `M0 ${near[0][1]} ${Array.from({ length: 73 }, (_, i) => `L${i * 20} ${round(hillY(i * 20, near))}`).join(" ")}`,
    }),
    [near, variant],
  );

  return (
    <svg data-landscape aria-hidden viewBox="0 0 1440 360" preserveAspectRatio="xMidYMax slice" className={`pointer-events-none absolute inset-x-0 bottom-0 w-full overflow-visible ${className}`}>
      <Defs id={id} />
      <g data-layer="far">
        <path d={paths.far} fill={`url(#${id}-far)`} opacity="0.9" />
        <path d={paths.farTrees} fill="#0e2047" />
        {variant === "camp" ? (
          <g transform="translate(1262 104)" opacity="0.7">
            <line x1="0" y1="0" x2="0" y2="-20" stroke="#7d8aa3" strokeWidth="1" />
            <path d="M0.5 -20 L11 -16.5 L0.5 -13 Z" fill="#e4a253" opacity="0.75" />
          </g>
        ) : null}
      </g>
      <g data-layer="mid">
        <path d={paths.mid} fill={`url(#${id}-mid)`} />
        <path d={paths.midTrees} fill="#0a172f" />
        <rect x="-40" y="196" width="1520" height="80" fill={`url(#${id}-mist)`} />
      </g>
      {variant === "camp" ? (
        <g data-layer="glow">
          <ellipse cx="720" cy="270" rx="260" ry="120" fill={`url(#${id}-halo)`} className="motion-safe:animate-[glow-breathe_4s_ease-in-out_infinite]" />
        </g>
      ) : null}
      <g data-layer="near">
        <path d={paths.near} fill={`url(#${id}-near)`} />
        <path d={paths.rim} fill="none" stroke={`url(#${id}-rim)`} strokeWidth="1" />
        <path d={paths.nearTrees} fill="#060d1c" />
        <path d={paths.nearSparse} fill="#08111f" />
        {variant === "camp" ? <Campfire id={id} fx={720} fy={300} /> : <Beacon id={id} x={720} y={152} />}
      </g>
      <path d="M-40 336 C 420 320 1020 320 1480 336 L1480 420 L-40 420 Z" fill="#070f20" />
    </svg>
  );
}
