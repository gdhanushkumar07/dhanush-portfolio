"use client";

import { Fragment, useEffect, useRef, type ReactNode } from "react";
import { ArrowUpRight, X } from "lucide-react";
import type { Project, ProjectCategory } from "@/lib/content";
import { GithubIcon } from "./primitives";
import { ProjectCover } from "./ProjectCover";

const LABELS: Record<ProjectCategory | "All", string> = {
  All: "All reports",
  ML: "Machine Learning",
  GenAI: "Generative AI",
  Backend: "Backend",
  Web: "Web",
};

const num = (i: number) => String(i + 1).padStart(2, "0");

/** Highlights figures (1,950+ · 36 · 1–10) inside a sentence. */
function Figures({ text }: { text: string }) {
  const parts = text.split(/(\d[\d,.]*(?:\+|%)?(?:\s?[–-]\s?\d+)?)/g);
  return (
    <>
      {parts.map((p, i) =>
        i % 2 ? (
          <span key={i} className="text-ivory">
            {p}
          </span>
        ) : (
          <Fragment key={i}>{p}</Fragment>
        ),
      )}
    </>
  );
}

function ProjectLinks({ project, size = "md" }: { project: Project; size?: "sm" | "md" }) {
  const base = `inline-flex items-center gap-2 rounded-full border border-ivory/15 text-sm text-ivory transition-[border-color,color,transform] duration-300 hover:-translate-y-0.5 hover:border-amber/60 hover:text-amber-bright ${size === "sm" ? "px-3.5 py-2" : "px-4 py-2.5"}`;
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

/** Architecture: the project's implementation steps drawn as a connected pipeline. */
function Pipeline({ steps, compact = false }: { steps: string[]; compact?: boolean }) {
  if (!steps.length) return null;
  return (
    <ol className="relative">
      <span aria-hidden className="absolute bottom-3 left-[5px] top-3 w-px bg-gradient-to-b from-amber/60 via-line-strong to-transparent" />
      {steps.map((s, i) => (
        <li key={s} className={`relative flex gap-4 ${compact ? "py-1.5" : "py-2"}`}>
          <span aria-hidden className={`relative mt-[0.45em] grid size-[11px] shrink-0 place-items-center rounded-full border ${i === 0 ? "border-amber bg-night" : "border-ivory/25 bg-night"}`}>
            <span className={`size-1 rounded-full ${i === 0 ? "bg-amber" : "bg-ivory/40"}`} />
          </span>
          <span className="min-w-0">
            <span className="mono mr-2 text-mist-dim">{num(i)}</span>
            <span className={`${compact ? "text-sm" : "text-[0.95rem]"} leading-relaxed text-ivory-dim`}>{s}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

function Meta({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="divide-y divide-hair border-y border-hair">
      {items.map(([k, v]) => (
        <div key={k} className="grid grid-cols-[6.5rem_1fr] gap-4 py-3">
          <dt className="mono pt-0.5 text-mist-dim">{k}</dt>
          <dd className="text-sm leading-relaxed text-ivory-dim">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function metaFor(p: Project): [string, ReactNode][] {
  const m: [string, ReactNode][] = [["Domain", p.categories.map((c) => LABELS[c]).join(" · ") || "—"]];
  if (p.period) m.push(["Period", p.period]);
  m.push([
    "Stack",
    <ul key="s" className="flex flex-wrap gap-1.5">
      {p.tech.map((t) => (
        <li key={t} className="rounded-full border border-hair bg-ivory/[0.03] px-2.5 py-0.5 text-xs text-ivory-dim">
          {t}
        </li>
      ))}
    </ul>,
  ]);
  return m;
}

function Results({ items }: { items: string[] }) {
  if (!items.length) return null;
  return (
    <ul className="space-y-2.5">
      {items.map((r) => (
        <li key={r} className="flex gap-3 text-sm leading-relaxed text-mist">
          <span aria-hidden className="mt-[0.55em] h-px w-4 shrink-0 bg-amber" />
          <span>
            <Figures text={r} />
          </span>
        </li>
      ))}
    </ul>
  );
}

// ---------------------------------------------------------------------------

export function CaseStudy({ project, index, onClose }: { project: Project | null; index: number; onClose: () => void }) {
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

  return (
    <dialog
      ref={ref}
      aria-labelledby="case-study-title"
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      className="m-auto max-h-[92dvh] w-[min(980px,94vw)] overflow-y-auto border border-line-strong bg-night-2 p-0 text-ivory shadow-2xl shadow-black/60 backdrop:bg-[#040a17]/85 backdrop:backdrop-blur-sm open:animate-[rise_.45s_var(--ease-out-soft)]"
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
              aria-label="Close discovery"
            >
              <X className="size-4" />
            </button>
          </div>
          <div className="px-6 pb-12 sm:px-10">
            <p className="mono -mt-2 text-amber">
              Discovery {num(index)} · {project.tagline}
            </p>
            <h3 id="case-study-title" className="display mt-4 text-[clamp(2.4rem,6vw,4rem)] leading-none">
              {project.title}
            </h3>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ivory-dim text-pretty">{project.summary}</p>
            {project.description ? <p className="mt-4 max-w-2xl leading-relaxed text-mist text-pretty">{project.description}</p> : null}
            <div className="mt-7 flex flex-wrap gap-2">
              <ProjectLinks project={project} />
            </div>

            <div className="mt-12 grid gap-12 md:grid-cols-[1fr_17rem]">
              <div className="space-y-10">
                {project.features.length ? (
                  <section>
                    <h4 className="mono text-amber">What it does</h4>
                    <div className="mt-4">
                      <Results items={project.features} />
                    </div>
                  </section>
                ) : null}
                {project.implementation.length ? (
                  <section>
                    <h4 className="mono text-amber">Technical implementation</h4>
                    <div className="mt-4">
                      <Pipeline steps={project.implementation} />
                    </div>
                  </section>
                ) : null}
                {project.results.length ? (
                  <section>
                    <h4 className="mono text-amber">Results</h4>
                    <div className="mt-4">
                      <Results items={project.results} />
                    </div>
                  </section>
                ) : null}
              </div>
              <aside>
                <Meta items={metaFor(project)} />
              </aside>
            </div>
          </div>
        </article>
      ) : null}
    </dialog>
  );
}

