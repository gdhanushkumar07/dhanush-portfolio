import { useMemo } from "react";
import type { Project } from "@/lib/content";
import { round, seeded } from "./primitives";

/**
 * Abstract, generated artwork for projects without a screenshot. It is an
 * illustration of the idea (stations, forecast horizon, agent graph), not a
 * depiction of real data.
 */
function Art({ project }: { project: Project }) {
  const r = useMemo(() => seeded(project.id), [project.id]);

  if (project.cover === "stations") {
    const pts = Array.from({ length: 70 }, () => ({ x: round(30 + r() * 540), y: round(40 + r() * 280), a: r() < 0.08 }));
    return (
      <>
        {pts.map((p, i) =>
          pts.slice(i + 1, i + 3).map((q, j) =>
            Math.hypot(p.x - q.x, p.y - q.y) < 90 ? <line key={`${i}-${j}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke="rgb(237 230 216 / 0.08)" /> : null,
          ),
        )}
        {pts.map((p, i) => (
          <g key={i}>
            {p.a ? <circle cx={p.x} cy={p.y} r="11" fill="none" stroke="#ecb877" strokeOpacity="0.7" /> : null}
            <circle cx={p.x} cy={p.y} r={p.a ? 3 : 1.8} fill={p.a ? "#ecb877" : "#ede6d8"} opacity={p.a ? 1 : 0.5} />
          </g>
        ))}
        <path d="M0 300 Q 150 270 300 290 T 600 280" fill="none" stroke="rgb(221 161 94 / 0.25)" strokeDasharray="3 5" />
      </>
    );
  }

  if (project.cover === "forecast") {
    const days = Array.from({ length: 10 }, (_, i) => i);
    const xs = (d: number) => 60 + d * 52;
    const mid = days.map((d) => 200 - Math.sin(d / 2.2) * 30 - d * 4);
    return (
      <>
        <path
          d={`M ${xs(0)} ${mid[0] - 6} ${days.map((d) => `L ${xs(d)} ${round(mid[d] - 6 - d * 9)}`).join(" ")} L ${xs(9)} ${round(mid[9] + 6 + 81)} ${days
            .slice()
            .reverse()
            .map((d) => `L ${xs(d)} ${round(mid[d] + 6 + d * 9)}`)
            .join(" ")} Z`}
          fill="rgb(221 161 94 / 0.1)"
          stroke="rgb(221 161 94 / 0.3)"
        />
        <polyline points={days.map((d) => `${xs(d)},${round(mid[d])}`).join(" ")} fill="none" stroke="#ecb877" strokeWidth="1.6" />
        {days.map((d) => (
          <g key={d}>
            <line x1={xs(d)} y1="60" x2={xs(d)} y2="320" stroke="rgb(237 230 216 / 0.06)" />
            <circle cx={xs(d)} cy={round(mid[d])} r="2.6" fill="#ede6d8" />
            <text x={xs(d)} y="338" textAnchor="middle" fontSize="10" fill="rgb(143 154 174 / 0.8)" fontFamily="var(--font-sans)">
              D{d + 1}
            </text>
          </g>
        ))}
      </>
    );
  }

  if (project.cover === "agent") {
    const hub = { x: 300, y: 180 };
    const ring = Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2 + 0.3;
      return { x: round(hub.x + Math.cos(a) * 170), y: round(hub.y + Math.sin(a) * 105) };
    });
    return (
      <>
        <ellipse cx={hub.x} cy={hub.y} rx="170" ry="105" fill="none" stroke="rgb(237 230 216 / 0.08)" strokeDasharray="2 6" />
        {ring.map((p, i) => (
          <g key={i}>
            <line x1={hub.x} y1={hub.y} x2={p.x} y2={p.y} stroke={i % 3 === 0 ? "rgb(221 161 94 / 0.45)" : "rgb(237 230 216 / 0.1)"} />
            <rect x={p.x - 16} y={p.y - 10} width="32" height="20" rx="10" fill="#111a2d" stroke="rgb(237 230 216 / 0.2)" />
            <circle cx={p.x - 5} cy={p.y} r="1.6" fill="#ede6d8" opacity="0.6" />
            <circle cx={p.x + 1} cy={p.y} r="1.6" fill="#ede6d8" opacity="0.6" />
            <circle cx={p.x + 7} cy={p.y} r="1.6" fill="#ede6d8" opacity="0.6" />
          </g>
        ))}
        <circle cx={hub.x} cy={hub.y} r="38" fill="rgb(221 161 94 / 0.08)" stroke="rgb(236 184 119 / 0.5)" />
        <circle cx={hub.x} cy={hub.y} r="5" fill="#ecb877" />
      </>
    );
  }

  const pts = Array.from({ length: 9 }, (_, i) => ({ x: round(80 + i * 55 + r() * 30), y: round(80 + r() * 200) }));
  return (
    <>
      <polyline points={pts.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke="rgb(221 161 94 / 0.4)" />
      {pts.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={i === 0 ? 4 : 2.2} fill={i === 0 ? "#ecb877" : "#ede6d8"} />
      ))}
    </>
  );
}

export function ProjectCover({ project, className = "" }: { project: Project; className?: string }) {
  if (project.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- images may be data: URLs from the admin
      <img src={project.image} alt={`${project.title} screenshot`} loading="lazy" decoding="async" className={`h-full w-full object-cover ${className}`} />
    );
  }
  return (
    <svg viewBox="0 0 600 360" preserveAspectRatio="xMidYMid slice" aria-hidden className={`h-full w-full ${className}`}>
      <rect width="600" height="360" fill="#0d1526" />
      <Art project={project} />
    </svg>
  );
}
