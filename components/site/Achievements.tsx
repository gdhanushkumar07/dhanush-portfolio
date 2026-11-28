import { ArrowUpRight, Award, BadgeCheck, Flag, Trophy } from "lucide-react";
import type { Achievement, PortfolioContent } from "@/lib/content";
import { Reveal, SectionHeader } from "./primitives";

const KIND: Record<Achievement["kind"], { label: string; Icon: typeof Trophy }> = {
  hackathon: { label: "Hackathon", Icon: Flag },
  certification: { label: "Certification", Icon: BadgeCheck },
  award: { label: "Award", Icon: Trophy },
  other: { label: "Milestone", Icon: Award },
};

export function Achievements({ content }: { content: PortfolioContent }) {
  const items = content.achievements;
  if (!items.length) return null;
  return (
    <section id="achievements" className="section-pad relative border-t border-line">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeader
              index="04"
              eyebrow="Achievements"
              title={
                <>
                  Milestones <em className="text-amber-bright">along the way.</em>
                </>
              }
              intro="Hackathons and certifications where I tested ideas against deadlines, judges and other builders."
            />
          </div>

          <ol className="relative">
            <span aria-hidden className="absolute bottom-2 left-[7px] top-2 w-px bg-gradient-to-b from-amber/60 via-line-strong to-transparent sm:left-[9.5rem]" />
            {items.map((a, i) => {
              const { label, Icon } = KIND[a.kind] ?? KIND.other;
              return (
                <Reveal as="li" key={a.id} delay={i * 60} className="relative grid gap-1 pb-12 pl-9 last:pb-0 sm:grid-cols-[8rem_1fr] sm:gap-12 sm:pl-0">
                  <span aria-hidden className="absolute left-0 top-1.5 grid size-[15px] place-items-center rounded-full border border-amber/70 bg-night sm:left-[calc(9.5rem-7px)]">
                    <span className="size-1.5 rounded-full bg-amber" />
                  </span>
                  <p className="display text-2xl text-ivory-dim sm:pt-0.5 sm:text-right">{a.date}</p>
                  <div className="sm:pl-2">
                    <p className="flex items-center gap-2 text-[0.7rem] uppercase tracking-[0.2em] text-amber">
                      <Icon className="size-3.5" /> {label}
                    </p>
                    <h3 className="mt-2 text-xl font-medium leading-snug text-ivory text-balance">{a.title}</h3>
                    <p className="mt-1 text-sm text-mist">{a.organization}</p>
                    {a.description ? <p className="mt-3 max-w-xl leading-relaxed text-mist text-pretty">{a.description}</p> : null}
                    {a.certificateUrl || a.link ? (
                      <div className="mt-4 flex flex-wrap gap-4 text-sm">
                        {a.certificateUrl ? (
                          <a href={a.certificateUrl} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 text-ivory underline decoration-amber/50 underline-offset-4 hover:text-amber-bright">
                            View certificate <ArrowUpRight className="size-3.5" />
                            <span className="sr-only"> for {a.title} (opens in a new tab)</span>
                          </a>
                        ) : null}
                        {a.link ? (
                          <a href={a.link} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 text-ivory underline decoration-amber/50 underline-offset-4 hover:text-amber-bright">
                            See the project <ArrowUpRight className="size-3.5" />
                            <span className="sr-only"> for {a.title} (opens in a new tab)</span>
                          </a>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                </Reveal>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
