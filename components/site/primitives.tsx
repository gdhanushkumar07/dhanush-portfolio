"use client";

import { useEffect, useRef, type ElementType, type ReactNode, type CSSProperties } from "react";

// ---------------------------------------------------------------------------
// Reveal on scroll: one shared IntersectionObserver for the whole page.
// ---------------------------------------------------------------------------

let observer: IntersectionObserver | null = null;
function getObserver() {
  if (observer || typeof window === "undefined") return observer;
  observer = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          observer?.unobserve(e.target);
        }
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
  );
  return observer;
}

export function Reveal({
  as: Tag = "div",
  delay = 0,
  className,
  children,
  ...rest
}: { as?: ElementType; delay?: number; className?: string; children: ReactNode } & Record<string, unknown>) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    const obs = getObserver();
    if (!el || !obs) return;
    obs.observe(el);
    return () => obs.unobserve(el);
  }, []);
  return (
    <Tag ref={ref} data-reveal="" className={className} style={{ "--reveal-delay": `${delay}ms` } as CSSProperties} {...rest}>
      {children}
    </Tag>
  );
}

export function SectionHeader({ index, eyebrow, title, intro, className = "" }: { index: string; eyebrow: string; title: ReactNode; intro?: ReactNode; className?: string }) {
  return (
    <Reveal className={`max-w-3xl ${className}`}>
      <p className="mono flex flex-wrap items-center gap-x-3 gap-y-1 text-mist">
        <span className="text-amber">§ {index}</span>
        <span aria-hidden className="h-px w-10 bg-line-strong" />
        {eyebrow}
      </p>
      <h2 className="display mt-6 text-[clamp(2.5rem,5.4vw,4.5rem)] leading-[1.02] text-ivory text-balance">{title}</h2>
      {intro ? <p className="mt-6 max-w-2xl text-[1.04rem] leading-relaxed text-mist text-pretty">{intro}</p> : null}
    </Reveal>
  );
}

/** Corner registration marks, like the corners of a survey sheet. */
export function CornerMarks({ className = "" }: { className?: string }) {
  const m = "absolute size-3 border-amber/50";
  return (
    <span aria-hidden className={`pointer-events-none absolute inset-0 ${className}`}>
      <span className={`${m} left-0 top-0 border-l border-t`} />
      <span className={`${m} right-0 top-0 border-r border-t`} />
      <span className={`${m} bottom-0 left-0 border-b border-l`} />
      <span className={`${m} bottom-0 right-0 border-b border-r`} />
    </span>
  );
}

// ---------------------------------------------------------------------------
// Deterministic randomness so SSR and hydration render identical SVGs.
// ---------------------------------------------------------------------------

export function seeded(seed: string | number) {
  let h = typeof seed === "number" ? seed : 0;
  if (typeof seed === "string") for (let i = 0; i < seed.length; i++) h = Math.imul(31, h) + seed.charCodeAt(i) | 0;
  let a = h >>> 0 || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const round = (n: number, p = 2) => Math.round(n * 10 ** p) / 10 ** p;

// ---------------------------------------------------------------------------
// Brand icons (lucide's brand set is deprecated; these are simple marks)
// ---------------------------------------------------------------------------

type IconProps = { className?: string };

export function GithubIcon({ className = "size-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.33-1.29-1.69-1.29-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a10.9 10.9 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
}

export function LinkedinIcon({ className = "size-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}

export function LeetcodeIcon({ className = "size-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <path d="M14.5 3 6.6 11.3a1.6 1.6 0 0 0 0 2.2l5.4 5.6a1.6 1.6 0 0 0 2.3 0L17 16.4" />
      <path d="M8.5 9.3 11.9 6a1.6 1.6 0 0 1 2.2 0L17 8.8" />
      <path d="M10.5 12.4h9" />
    </svg>
  );
}

/** Small four-point star used as a recurring brand mark. */
export function StarMark({ className = "size-3" }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden className={className} fill="currentColor">
      <path d="M8 0c.4 3.9 2.1 6.6 8 8-5.9 1.4-7.6 4.1-8 8-.4-3.9-2.1-6.6-8-8 5.9-1.4 7.6-4.1 8-8Z" />
    </svg>
  );
}

/** Compass-rose brand mark used in the nav, footer and admin. */
export function BrandMark({ className = "size-9" }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden className={className}>
      <circle cx="20" cy="20" r="19" fill="#0b1629" stroke="rgb(220 180 120 / 0.35)" />
      <circle cx="20" cy="20" r="14" fill="none" stroke="rgb(242 235 221 / 0.12)" strokeDasharray="1 2.4" />
      <path d="M20 6 L23 20 L20 34 L17 20 Z" fill="rgb(242 235 221 / 0.2)" />
      <path d="M20 6 L23 20 L17 20 Z" fill="#e4a253" />
      <path d="M6 20 L20 18.2 L34 20 L20 21.8 Z" fill="rgb(242 235 221 / 0.25)" />
      <circle cx="20" cy="20" r="2" fill="#070f20" stroke="#f2ebdd" strokeWidth="0.8" />
    </svg>
  );
}
