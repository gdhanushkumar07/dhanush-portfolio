import type { Project } from "@/lib/content";
import { round, seeded } from "./primitives";

/* =========================================================================
 * One source of truth for the expedition's waypoints.
 *
 * Two numbering systems exist and must never be mixed up:
 *   - journey index: position on the whole expedition (Basecamp = 0 … Destination = last)
 *   - project index: position among the discoveries ("Project 02 / 03")
 *
 * Every map, label and indicator derives from the structures below.
 * ====================================================================== */

export type Kind = "camp" | "stop" | "discovery" | "beacon";

export interface Waypoint {
  key: string;
  label: string;
  kind: Kind;
  x: number;
  y: number;
  /** Present only on discoveries: 0-based position among the projects. */
  projectIndex?: number;
}

/** Journey index of the first discovery (Basecamp 0, Explorer 1, Toolkit 2). */
export const FIRST_DISCOVERY_WAYPOINT = 3;

/* ---- Global expedition map (Explorer → Destination) -------------------- */

export const MAP_W = 420;
export const MAP_H = 900;

export function buildWaypoints(discoveries: Project[]): Waypoint[] {
  const base: Omit<Waypoint, "x" | "y">[] = [
    { key: "basecamp", label: "Basecamp", kind: "camp" },
    { key: "explorer", label: "The Explorer", kind: "stop" },
    { key: "toolkit", label: "The Toolkit", kind: "stop" },
    ...discoveries.map((p, i) => ({ key: p.id, label: p.title, kind: "discovery" as const, projectIndex: i })),
    { key: "milestones", label: "The Milestones", kind: "stop" },
    { key: "destination", label: "Destination", kind: "beacon" },
  ];
  const r = seeded("route");
  const n = base.length;
  return base.map((w, i) => ({
    ...w,
    y: round(MAP_H - 70 - (i / (n - 1)) * (MAP_H - 150)),
    x: round(i === 0 ? 120 : i === n - 1 ? 250 : (i % 2 ? 300 : 116) + (r() - 0.5) * 40),
  }));
}

/** Catmull-Rom through the points, one cubic segment per leg. */
export function segments(w: { x: number; y: number }[]) {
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

/** Joins per-leg segments into one continuous path string. */
export function joinSegments(segs: string[]) {
  return segs.map((s, i) => (i === 0 ? s : s.replace(/^M[^C]+/, ""))).join(" ");
}

/* ---- Regional discovery map (the three projects) ------------------------ */

export const DMAP_W = 520;
export const DMAP_H = 700;

export interface DiscoveryStop {
  /** Same key as the global waypoint for this project. */
  key: string;
  id: string;
  title: string;
  /** 0-based project index ("Project 01 / 03" is projectIndex 0). */
  projectIndex: number;
  /** Journey index of the matching global waypoint. */
  journeyIndex: number;
  cover: Project["cover"];
  x: number;
  y: number;
}

export interface DiscoveryRoute {
  trail: { x: number; y: number };
  stops: DiscoveryStop[];
  exit: { x: number; y: number };
  /** trail → stops → exit, as a list of points. */
  points: { x: number; y: number }[];
}

export function discoveryRoute(projects: Project[]): DiscoveryRoute {
  const n = projects.length;
  const trail = { x: 96, y: 632 };
  const exit = { x: 196, y: 58 };
  const stops: DiscoveryStop[] = projects.map((p, i) => {
    const y = n === 1 ? 346 : round(trail.y - ((i + 1) / (n + 1)) * (trail.y - exit.y));
    const x = n === 1 ? 320 : i % 2 === 0 ? 366 : 156;
    return { key: p.id, id: p.id, title: p.title, projectIndex: i, journeyIndex: FIRST_DISCOVERY_WAYPOINT + i, cover: p.cover, x, y };
  });
  return { trail, stops, exit, points: [trail, ...stops, exit] };
}

/** A closed, gently wobbling contour (topographic line). */
export function blobPath(cx: number, cy: number, rx: number, ry: number, phase = 0, amp = 0.12, steps = 44) {
  let d = "";
  for (let a = 0; a <= steps; a++) {
    const t = (a / steps) * Math.PI * 2;
    const w = 1 + amp * Math.sin(t * 3 + phase) + amp * 0.5 * Math.sin(t * 5 + phase * 1.7);
    d += `${a ? "L" : "M"}${round(cx + Math.cos(t) * rx * w)} ${round(cy + Math.sin(t) * ry * w)} `;
  }
  return d + "Z";
}
