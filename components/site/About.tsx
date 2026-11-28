import { GraduationCap } from "lucide-react";
import type { PortfolioContent } from "@/lib/content";
import { Reveal, SectionHeader, StarMark } from "./primitives";

export function About({ content }: { content: PortfolioContent }) {
  const { about, education, profile } = content;
  return (
    <section id="about" className="section-pad relative">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeader index="01" eyebrow="About" title={about.heading} />

        <div className="mt-14 grid gap-12 lg:grid-cols-[1.25fr_1fr] lg:gap-20">
          <div className="min-w-0">
            {about.paragraphs.map((p, i) => (
              <Reveal as="p" key={i} delay={i * 80} className={`text-pretty leading-relaxed ${i === 0 ? "text-[1.2rem] text-ivory-dim sm:text-[1.35rem]" : "mt-6 text-[1.05rem] text-mist"}`}>
                {p}
              </Reveal>
            ))}

            {about.focus.length ? (
              <Reveal delay={160} className="mt-10">
                <h3 className="text-xs uppercase tracking-[0.2em] text-mist-dim">Focus areas</h3>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {about.focus.map((f) => (
                    <li key={f} className="chip">
                      <StarMark className="size-2 text-amber" />
                      {f}
                    </li>
                  ))}
                </ul>
              </Reveal>
            ) : null}
          </div>

          <div className="min-w-0 space-y-4">
            {education.map((e, i) => (
              <Reveal key={e.id} delay={i * 80} className="relative overflow-hidden rounded-2xl border border-line bg-surface/60 p-6 sm:p-8">
                <div className="flex items-start justify-between gap-6">
                  <div>
                    <p className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-amber">
                      <GraduationCap className="size-4" /> {i === 0 ? "Education" : "Earlier"}
                    </p>
                    <h3 className="mt-4 text-lg font-medium leading-snug text-ivory text-balance">{e.institution}</h3>
                    <p className="mt-1 text-mist">{e.degree}</p>
                    <p className="mt-1 text-sm text-mist-dim">
                      {[e.location, e.start && e.end ? `${e.start} – ${e.end}` : e.end ? `Class of ${e.end}` : ""].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  {e.score ? (
                    <div className="shrink-0 text-right">
                      <p className={`display text-amber-bright ${i === 0 ? "text-5xl sm:text-6xl" : "text-4xl"}`}>{e.score.split("/")[0].trim()}</p>
                      <p className="mt-1 text-xs uppercase tracking-[0.18em] text-mist">
                        {e.scoreLabel}
                        {e.score.includes("/") ? ` / ${e.score.split("/")[1].trim()}` : ""}
                      </p>
                    </div>
                  ) : null}
                </div>
                {e.end && Number(e.end) >= new Date().getFullYear() ? (
                  <p className="mt-6 border-t border-line pt-4 text-sm text-mist">
                    Graduating <span className="text-ivory">{e.end}</span>
                  </p>
                ) : null}
              </Reveal>
            ))}

            {profile.location ? (
              <Reveal delay={120} className="flex items-center justify-between rounded-2xl border border-line px-6 py-4 text-sm">
                <span className="text-mist">Based in</span>
                <span className="text-ivory">{profile.location}</span>
              </Reveal>
            ) : null}
          </div>
        </div>

        {about.stats.length ? (
          <Reveal as="dl" className="mt-20 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
            {about.stats.map((s) => (
              <div key={s.label} className="bg-night px-6 py-8 sm:px-8">
                <dt className="sr-only">{s.label}</dt>
                <dd>
                  <span className="display block text-5xl text-ivory sm:text-6xl">{s.value}</span>
                  <span className="mt-3 block text-sm leading-relaxed text-mist">{s.label}</span>
                </dd>
              </div>
            ))}
          </Reveal>
        ) : null}
      </div>
    </section>
  );
}
