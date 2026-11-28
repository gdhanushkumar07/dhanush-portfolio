"use client";

import { useId, useMemo, useState, type KeyboardEvent } from "react";
import type { PortfolioContent, SkillCategory } from "@/lib/content";
import { Reveal, SectionHeader, round } from "./primitives";

const W = 520;
const H = 440;
const CX = W / 2;
const CY = H / 2;

function layout(categories: SkillCategory[]) {
  const n = Math.max(categories.length, 1);
  return categories.map((c, i) => {
    const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
    const x = CX + Math.cos(a) * 160;
    const y = CY + Math.sin(a) * 150;
    const m = c.items.length;
    const sats = c.items.map((_, j) => {
      const spread = Math.min(Math.PI * 1.5, 0.42 * m);
      const sa = a + (m === 1 ? 0 : -spread / 2 + (j / (m - 1)) * spread);
      const rr = 34 + (j % 2) * 14;
      return { x: round(x + Math.cos(sa) * rr), y: round(y + Math.sin(sa) * rr) };
    });
    // keep labels on the outside of the node
    const below = Math.sin(a) > 0.3;
    return { x: round(x), y: round(y), a, sats, below };
  });
}

/** Break long category names into short lines so they stay inside the chart. */
function wrapLabel(name: string, max = 16) {
  const lines: string[] = [];
  for (const w of name.split(/\s+/)) {
    const last = lines[lines.length - 1];
    if (last && (last + " " + w).length <= max) lines[lines.length - 1] = `${last} ${w}`;
    else lines.push(w);
  }
  return lines.slice(0, 3);
}

function Constellation({ categories, active, onSelect }: { categories: SkillCategory[]; active: number; onSelect: (i: number) => void }) {
  const nodes = useMemo(() => layout(categories), [categories]);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full overflow-visible" aria-hidden>
      <polygon points={nodes.map((n) => `${n.x},${n.y}`).join(" ")} fill="none" stroke="rgb(237 230 216 / 0.07)" strokeDasharray="3 6" />
      {nodes.map((n, i) => (
        <line key={`s${i}`} x1={CX} y1={CY} x2={n.x} y2={n.y} stroke={i === active ? "rgb(221 161 94 / 0.6)" : "rgb(237 230 216 / 0.08)"} className="transition-[stroke] duration-500" />
      ))}
      <circle cx={CX} cy={CY} r="20" fill="none" stroke="rgb(237 230 216 / 0.14)" />
      <circle cx={CX} cy={CY} r="3.5" fill="#ede6d8" />

      {nodes.map((n, i) => {
        const on = i === active;
        return (
          <g key={categories[i].id} onClick={() => onSelect(i)} className="cursor-pointer">
            {n.sats.map((s, j) => (
              <g key={j}>
                <line x1={n.x} y1={n.y} x2={s.x} y2={s.y} stroke={on ? "rgb(221 161 94 / 0.35)" : "rgb(237 230 216 / 0.05)"} className="transition-[stroke] duration-500" />
                <circle cx={s.x} cy={s.y} r={on ? 2.4 : 1.6} fill={on ? "#ecb877" : "#ede6d8"} opacity={on ? 0.95 : 0.35} className="transition-all duration-500" />
              </g>
            ))}
            <circle cx={n.x} cy={n.y} r="26" fill="transparent" />
            {on ? <circle cx={n.x} cy={n.y} r="13" fill="none" stroke="rgb(236 184 119 / 0.55)" /> : null}
            <circle cx={n.x} cy={n.y} r={on ? 6 : 4.5} fill={on ? "#ecb877" : "#ede6d8"} className="transition-all duration-500" />
            <text
              x={n.x}
              y={n.below ? n.y + 66 : n.y - 58 - (wrapLabel(categories[i].name).length - 1) * 16}
              textAnchor="middle"
              fontSize="13.5"
              letterSpacing="1.3"
              fill={on ? "#ecb877" : "rgb(143 154 174 / 0.95)"}
              fontFamily="var(--font-sans)"
              style={{ textTransform: "uppercase" }}
              className="transition-[fill] duration-500"
            >
              {wrapLabel(categories[i].name).map((line, k) => (
                <tspan key={k} x={n.x} dy={k === 0 ? 0 : 16}>
                  {line}
                </tspan>
              ))}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function Skills({ content }: { content: PortfolioContent }) {
  const categories = content.skills;
  const [active, setActive] = useState(0);
  const uid = useId();
  const current = categories[Math.min(active, categories.length - 1)];

  const usedInProjects = useMemo(() => {
    const s = new Set<string>();
    content.projects.filter((p) => p.published).forEach((p) => p.tech.forEach((t) => s.add(t.toLowerCase())));
    return s;
  }, [content.projects]);

  if (!current) return null;

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const last = categories.length - 1;
    const next = e.key === "ArrowRight" || e.key === "ArrowDown" ? (i === last ? 0 : i + 1) : e.key === "ArrowLeft" || e.key === "ArrowUp" ? (i === 0 ? last : i - 1) : e.key === "Home" ? 0 : e.key === "End" ? last : -1;
    if (next < 0) return;
    e.preventDefault();
    setActive(next);
    document.getElementById(`${uid}-tab-${next}`)?.focus();
  };

  return (
    <section id="skills" className="section-pad relative overflow-hidden border-t border-line">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeader
          index="03"
          eyebrow="Skills"
          title={
            <>
              A connected toolkit, <em className="text-amber-bright">not a checklist.</em>
            </>
          }
          intro="The tools I reach for across modelling, retrieval, APIs and interfaces. Pick a category to explore it."
        />

        <div className="mt-14 grid items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          <Reveal className="mx-auto w-full min-w-0 max-w-[540px] px-2 max-sm:max-w-[360px]">
            <Constellation categories={categories} active={active} onSelect={setActive} />
          </Reveal>

          <Reveal delay={100} className="min-w-0">
            <div role="tablist" aria-label="Skill categories" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
              {categories.map((c, i) => {
                const on = i === active;
                return (
                  <button
                    key={c.id}
                    id={`${uid}-tab-${i}`}
                    role="tab"
                    type="button"
                    aria-selected={on}
                    aria-controls={`${uid}-panel`}
                    tabIndex={on ? 0 : -1}
                    onClick={() => setActive(i)}
                    onKeyDown={(e) => onKey(e, i)}
                    className={`shrink-0 rounded-full border px-4 py-2 text-sm transition-colors ${
                      on ? "border-amber bg-amber/10 text-amber-bright" : "border-line-strong text-mist hover:border-ivory/40 hover:text-ivory"
                    }`}
                  >
                    {c.name}
                  </button>
                );
              })}
            </div>

            <div id={`${uid}-panel`} role="tabpanel" aria-labelledby={`${uid}-tab-${active}`} className="mt-8 min-h-[15rem]">
              <div key={current.id} className="animate-[rise_.5s_var(--ease-out-soft)]">
                <p className="flex items-baseline gap-3">
                  <span className="display text-4xl text-ivory sm:text-5xl">{current.name}</span>
                  <span className="text-sm tabular-nums text-mist-dim">{current.items.length}</span>
                </p>
                {current.description ? <p className="mt-3 text-mist">{current.description}</p> : null}
                <ul className="mt-7 flex flex-wrap gap-2.5">
                  {current.items.map((s) => {
                    const used = usedInProjects.has(s.toLowerCase());
                    return (
                      <li key={s} className={`chip px-4 py-2 text-sm ${used ? "border-amber/40 text-ivory" : ""}`}>
                        {used ? <span aria-hidden className="size-1.5 rounded-full bg-amber" /> : null}
                        {s}
                        {used ? <span className="sr-only"> (used in the projects above)</span> : null}
                      </li>
                    );
                  })}
                </ul>
                {current.items.some((s) => usedInProjects.has(s.toLowerCase())) ? (
                  <p className="mt-6 flex items-center gap-2 text-xs text-mist-dim">
                    <span aria-hidden className="size-1.5 rounded-full bg-amber" /> Used in the projects above
                  </p>
                ) : null}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
