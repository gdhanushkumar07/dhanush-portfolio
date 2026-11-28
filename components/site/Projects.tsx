"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, X } from "lucide-react";
import { PROJECT_CATEGORIES, type PortfolioContent, type Project, type ProjectCategory } from "@/lib/content";
import { GithubIcon, Reveal, SectionHeader } from "./primitives";
import { ProjectCover } from "./ProjectCover";

const LABELS: Record<ProjectCategory | "All", string> = {
  All: "All work",
  ML: "Machine Learning",
  GenAI: "Generative AI",
  Backend: "Backend",
  Web: "Web",
};

function ProjectLinks({ project, compact = false }: { project: Project; compact?: boolean }) {
  const base = `inline-flex items-center gap-2 rounded-full border border-line-strong text-sm text-ivory transition-colors hover:border-amber/70 hover:text-amber-bright ${compact ? "px-3.5 py-2" : "px-4 py-2.5"}`;
  return (
    <>
      {project.github ? (
        <a href={project.github} target="_blank" rel="noreferrer noopener" className={base}>
          <GithubIcon className="size-4" /> Code
          <span className="sr-only"> for {project.title} on GitHub (opens in a new tab)</span>
        </a>
      ) : null}
      {project.demo ? (
        <a href={project.demo} target="_blank" rel="noreferrer noopener" className={base}>
          Live demo <ArrowUpRight className="size-4" />
          <span className="sr-only"> of {project.title} (opens in a new tab)</span>
        </a>
      ) : null}
    </>
  );
}

function CaseStudy({ project, index, onClose }: { project: Project | null; index: number; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (project && !d.open) {
      d.showModal();
      d.scrollTop = 0;
      document.body.style.overflow = "hidden";
    } else if (!project && d.open) d.close();
  }, [project]);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const onCloseEvt = () => {
      document.body.style.overflow = "";
      onClose();
    };
    d.addEventListener("close", onCloseEvt);
    return () => d.removeEventListener("close", onCloseEvt);
  }, [onClose]);

  const blocks: [string, string[]][] = project
    ? ([
        ["What it does", project.features],
        ["Technical implementation", project.implementation],
        ["Results", project.results],
      ] as [string, string[]][]).filter(([, items]) => items.length)
    : [];

  return (
    <dialog
      ref={ref}
      aria-labelledby="case-study-title"
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      className="m-auto max-h-[92dvh] w-[min(920px,94vw)] overflow-y-auto rounded-3xl border border-line-strong bg-night-2 p-0 text-ivory shadow-2xl shadow-black/60 backdrop:bg-night/80 backdrop:backdrop-blur-sm open:animate-[rise_.45s_var(--ease-out-soft)]"
    >
      {project ? (
        <article>
          <div className="relative aspect-[16/7] overflow-hidden border-b border-line">
            <ProjectCover project={project} />
            <div className="absolute inset-0 bg-gradient-to-t from-night-2 via-night-2/30 to-transparent" />
            <button
              type="button"
              onClick={() => ref.current?.close()}
              className="absolute right-4 top-4 grid size-10 place-items-center rounded-full border border-line-strong bg-night/70 text-ivory backdrop-blur transition-colors hover:text-amber-bright"
              aria-label="Close case study"
            >
              <X className="size-4" />
            </button>
          </div>
          <div className="px-6 pb-10 sm:px-10">
            <p className="eyebrow -mt-2 flex items-center gap-3">
              <span className="tabular-nums text-mist">Project {String(index + 1).padStart(2, "0")}</span>
              <span aria-hidden className="h-px w-6 bg-amber/60" />
              {project.tagline}
            </p>
            <h3 id="case-study-title" className="display mt-4 text-[clamp(2.4rem,6vw,3.8rem)]">
              {project.title}
            </h3>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ivory-dim text-pretty">{project.summary}</p>
            {project.description ? <p className="mt-4 max-w-2xl leading-relaxed text-mist text-pretty">{project.description}</p> : null}

            <div className="mt-6 flex flex-wrap gap-2">
              <ProjectLinks project={project} />
            </div>

            <div className="mt-10 grid gap-10 md:grid-cols-[1fr_15rem]">
              <div className="space-y-9">
                {blocks.map(([title, items]) => (
                  <section key={title}>
                    <h4 className="text-xs uppercase tracking-[0.2em] text-amber">{title}</h4>
                    <ul className="mt-4 space-y-3">
                      {items.map((it) => (
                        <li key={it} className="flex gap-3 leading-relaxed text-ivory-dim">
                          <span aria-hidden className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-amber/70" />
                          {it}
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
              <aside className="md:border-l md:border-line md:pl-8">
                <h4 className="text-xs uppercase tracking-[0.2em] text-mist-dim">Stack</h4>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {project.tech.map((t) => (
                    <li key={t} className="chip">
                      {t}
                    </li>
                  ))}
                </ul>
                <h4 className="mt-8 text-xs uppercase tracking-[0.2em] text-mist-dim">Domain</h4>
                <p className="mt-3 text-sm text-ivory-dim">{project.categories.map((c) => LABELS[c]).join(", ")}</p>
                {project.period ? (
                  <>
                    <h4 className="mt-8 text-xs uppercase tracking-[0.2em] text-mist-dim">When</h4>
                    <p className="mt-3 text-sm text-ivory-dim">{project.period}</p>
                  </>
                ) : null}
              </aside>
            </div>
          </div>
        </article>
      ) : null}
    </dialog>
  );
}

function ProjectRow({ project, index, flip, onOpen }: { project: Project; index: number; flip: boolean; onOpen: () => void }) {
  return (
    <article className="group grid items-center gap-8 lg:grid-cols-2 lg:gap-14 animate-[fade_.5s_var(--ease-out-soft)]">
      <button
        type="button"
        onClick={onOpen}
        className={`relative block aspect-[5/3] overflow-hidden rounded-2xl border border-line text-left ${flip ? "lg:order-2" : ""}`}
        aria-label={`Open the ${project.title} case study`}
      >
        <ProjectCover project={project} className="transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.03]" />
        <span className="absolute left-4 top-4 rounded-full border border-line-strong bg-night/70 px-3 py-1 text-[0.7rem] uppercase tracking-[0.18em] text-ivory backdrop-blur">
          {project.categories.map((c) => (c === "GenAI" ? "GenAI" : c)).join(" · ")}
        </span>
      </button>

      <div>
        <p className="flex items-baseline gap-4">
          <span className="display text-5xl text-amber/80 tabular-nums">{String(index + 1).padStart(2, "0")}</span>
          <span className="text-xs uppercase tracking-[0.2em] text-mist">{project.tagline}</span>
        </p>
        <h3 className="display mt-3 text-[clamp(2.2rem,4.4vw,3.4rem)] text-ivory">{project.title}</h3>
        <p className="mt-4 max-w-xl leading-relaxed text-mist text-pretty">{project.summary}</p>

        {project.features.length ? (
          <ul className="mt-6 space-y-2 text-sm text-ivory-dim">
            {project.features.slice(0, 3).map((f) => (
              <li key={f} className="flex gap-3">
                <span aria-hidden className="mt-[0.55em] h-px w-3 shrink-0 bg-amber/70" />
                {f}
              </li>
            ))}
          </ul>
        ) : null}

        <ul className="mt-6 flex flex-wrap gap-2" aria-label="Technologies">
          {project.tech.map((t) => (
            <li key={t} className="chip text-[0.72rem]">
              {t}
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onOpen}
            className="inline-flex items-center gap-2 rounded-full bg-ivory px-4 py-2.5 text-sm font-medium text-night transition-colors hover:bg-amber-bright"
          >
            Read case study <ArrowUpRight className="size-4" />
          </button>
          <ProjectLinks project={project} />
        </div>
      </div>
    </article>
  );
}

export function Projects({ content }: { content: PortfolioContent }) {
  const projects = useMemo(() => content.projects.filter((p) => p.published), [content.projects]);
  const [filter, setFilter] = useState<ProjectCategory | "All">("All");
  const [openId, setOpenId] = useState<string | null>(null);

  const counts = useMemo(() => {
    const m: Record<string, number> = { All: projects.length };
    for (const c of PROJECT_CATEGORIES) m[c] = projects.filter((p) => p.categories.includes(c)).length;
    return m;
  }, [projects]);

  const shown = filter === "All" ? projects : projects.filter((p) => p.categories.includes(filter));
  const open = projects.find((p) => p.id === openId) ?? null;
  const tabs = (["All", ...PROJECT_CATEGORIES] as const).filter((t) => counts[t] > 0);

  return (
    <section id="projects" className="section-pad relative border-t border-line">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeader
          index="02"
          eyebrow="Selected work"
          title={
            <>
              Systems built end to end, <em className="text-amber-bright">from data to interface.</em>
            </>
          }
          intro="Each project covers the whole path: understanding the data, building and evaluating models, and shipping the API and interface around them."
        />

        <Reveal className="mt-12">
          <div role="group" aria-label="Filter projects by domain" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
            {tabs.map((t) => {
              const active = filter === t;
              return (
                <button
                  key={t}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(t)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm transition-colors ${
                    active ? "border-amber bg-amber/10 text-amber-bright" : "border-line-strong text-mist hover:border-ivory/40 hover:text-ivory"
                  }`}
                >
                  {LABELS[t]}
                  <span className={`tabular-nums text-xs ${active ? "text-amber" : "text-mist-dim"}`}>{counts[t]}</span>
                </button>
              );
            })}
          </div>
        </Reveal>

        <p className="sr-only" aria-live="polite">
          Showing {shown.length} {shown.length === 1 ? "project" : "projects"}
        </p>

        <div key={filter} className="mt-14 space-y-24 sm:space-y-28">
          {shown
            .filter((p) => p.featured)
            .map((p, i) => (
              <ProjectRow key={p.id} project={p} index={projects.indexOf(p)} flip={i % 2 === 1} onOpen={() => setOpenId(p.id)} />
            ))}

          {shown.some((p) => !p.featured) ? (
            <div>
              <h3 className="text-xs uppercase tracking-[0.2em] text-mist-dim">More projects</h3>
              <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {shown
                  .filter((p) => !p.featured)
                  .map((p) => (
                    <li key={p.id} className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface/40 transition-colors hover:border-line-strong">
                      <button type="button" onClick={() => setOpenId(p.id)} className="aspect-[16/8] overflow-hidden border-b border-line" aria-label={`Open the ${p.title} case study`}>
                        <ProjectCover project={p} className="transition-transform duration-700 group-hover:scale-[1.04]" />
                      </button>
                      <div className="flex flex-1 flex-col p-5">
                        <p className="text-xs uppercase tracking-[0.18em] text-mist">{p.tagline}</p>
                        <h4 className="mt-2 text-lg font-medium text-ivory">{p.title}</h4>
                        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-mist">{p.summary}</p>
                        <div className="mt-auto flex flex-wrap gap-2 pt-5">
                          <button type="button" onClick={() => setOpenId(p.id)} className="inline-flex items-center gap-1.5 rounded-full bg-ivory px-3.5 py-2 text-sm font-medium text-night hover:bg-amber-bright">
                            Details <ArrowUpRight className="size-4" />
                          </button>
                          <ProjectLinks project={p} compact />
                        </div>
                      </div>
                    </li>
                  ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>

      <CaseStudy project={open} index={open ? projects.indexOf(open) : 0} onClose={() => setOpenId(null)} />
    </section>
  );
}
