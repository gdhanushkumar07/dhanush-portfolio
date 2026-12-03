"use client";

import { useCallback, useMemo, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/content";
import { ArtifactPlate } from "./artifacts";
import { DiscoveryMap } from "./DiscoveryMap";
import { FIRST_DISCOVERY_WAYPOINT, discoveryRoute } from "./journeyModel";
import { GithubIcon, round } from "./primitives";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const pad = (n: number) => String(n).padStart(2, "0");

/* Scroll timeline, in abstract units. Each project owns U units:
 *   a(k) − 0.15   the seal begins to open
 *   a(k) + 0.61   everything is revealed; the reader has until a(k) + 0.85
 *   a(k) + 0.85   the project leaves and the route runs on to the next waypoint
 */
const U = 1.25;
const A = (k: number) => 0.6 + k * U;
const OPEN_LEAD = 0.15;
const EXIT_AT = 0.85;
const VH_PER_UNIT = 0.8;

type Pin = { st: ScrollTrigger; T: number };

export function Discoveries({ projects, onOpen }: { projects: Project[]; onOpen: (id: string) => void }) {
  const root = useRef<HTMLElement>(null);
  const pin = useRef<Pin | null>(null);
  const n = projects.length;
  const route = useMemo(() => discoveryRoute(projects), [projects]);

  const goTo = useCallback(
    (k: number) => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const behavior = reduce ? "auto" : "smooth";
      const p = pin.current;
      if (p) {
        const y = p.st.start + ((A(k) + 0.7) / p.T) * (p.st.end - p.st.start);
        window.scrollTo({ top: y, behavior });
      } else {
        root.current?.querySelector(`[data-plate="${k}"]`)?.scrollIntoView({ behavior, block: "start" });
      }
    },
    [],
  );

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const plates = q("[data-plate]") as HTMLElement[];
      const stage = q("[data-pin-stage]")[0] as HTMLElement;
      const navBtns = q("[data-pbtn]");
      const nodes = q("[data-node]");
      const hudIdx = q("[data-dhud-idx]");
      const hudName = q("[data-dhud-name]");
      const hudPct = q("[data-dhud-pct]");
      const bar = q("[data-dbar]")[0] as HTMLElement | undefined;
      let lastActive = -2;

      /** k = -1 means "still at the trailhead". */
      const setActive = (k: number) => {
        if (k === lastActive) return;
        lastActive = k;
        navBtns.forEach((b, i) => (i === k ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")));
        hudIdx.forEach((el) => (el.textContent = pad(Math.max(0, k + 1))));
        hudName.forEach((el) => (el.textContent = k < 0 ? "Trailhead" : projects[k].title));
        nodes.forEach((nd, i) => nd.setAttribute("data-state", i < k ? "reached" : i === k ? "active" : "ahead"));
      };

      /** Same tween but never writes its start values early, so any scroll jump or reversal stays correct. */
      const ft = (tl: gsap.core.Timeline, target: gsap.TweenTarget, from: gsap.TweenVars, to: gsap.TweenVars, at: number) => {
        // Projects edited in the admin may lack a bullet list, description and so on: skip what isn't there.
        if (target == null || (Array.isArray(target) && target.filter(Boolean).length === 0)) return;
        tl.fromTo(target, from, { ...to, immediateRender: false }, at);
      };
      /** Flattens several element lists into one, dropping empties. */
      const all = (...lists: (Element | null | Element[])[]) => lists.flat().filter(Boolean) as Element[];

      const sel = (plate: Element) => gsap.utils.selector(plate);
      const c = (plate: Element, name: string) => sel(plate)(`[data-c="${name}"]`);

      /** The discovery sequence: the seal glows, the shutters part, the artwork draws, the story arrives. */
      const buildOpen = (tl: gsap.core.Timeline, plate: Element, at: number, fadePlate: boolean) => {
        const $ = sel(plate);
        if (fadePlate) ft(tl, plate, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05, ease: "none" }, at);
        ft(tl, $("[data-seam]"), { autoAlpha: 0, scaleY: 0.2 }, { autoAlpha: 1, scaleY: 1, duration: 0.18, ease: "power2.out" }, at);
        ft(tl, $("[data-latch]"), { autoAlpha: 0, scale: 0.7 }, { autoAlpha: 1, scale: 1, duration: 0.14, ease: "power2.out" }, at);
        ft(tl, $("[data-latch]"), { rotation: 0 }, { rotation: 90, duration: 0.14, ease: "power2.inOut" }, at + 0.08);
        ft(tl, $("[data-latch]"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.1 }, at + 0.26);
        ft(tl, $('[data-shutter="l"]'), { xPercent: 0 }, { xPercent: -102, duration: 0.34, ease: "power3.inOut" }, at + 0.16);
        ft(tl, $('[data-shutter="r"]'), { xPercent: 0 }, { xPercent: 102, duration: 0.34, ease: "power3.inOut" }, at + 0.16);
        ft(tl, $("[data-seam]"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.18 }, at + 0.32);
        ft(tl, $("[data-draw]"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.5, ease: "power2.out", stagger: { amount: 0.22 } }, at + 0.28);
        ft(tl, $("[data-pop]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, stagger: { amount: 0.3 } }, at + 0.34);
        ft(tl, c(plate, "label"), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.2, ease: "power2.out" }, at + 0.1);
        ft(tl, c(plate, "title"), { yPercent: 108 }, { yPercent: 0, duration: 0.34, ease: "power3.out" }, at + 0.2);
        ft(tl, c(plate, "desc"), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.22, ease: "power2.out" }, at + 0.3);
        ft(tl, c(plate, "point"), { autoAlpha: 0, x: -12 }, { autoAlpha: 1, x: 0, duration: 0.2, ease: "power2.out", stagger: 0.05 }, at + 0.38);
        ft(tl, c(plate, "tech"), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.2 }, at + 0.5);
        ft(tl, c(plate, "actions"), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.2 }, at + 0.56);
      };

      /** Closed state for every plate: sealed, undrawn, text waiting. Nothing is hidden without JavaScript. */
      const seal = (plate: Element) => {
        const $ = sel(plate);
        const set = (els: Element[], vars: gsap.TweenVars) => els.length && gsap.set(els, vars);
        set(all($("[data-shutter]")), { autoAlpha: 1, xPercent: 0 });
        set(all($("[data-seam]"), $("[data-latch]")), { autoAlpha: 0 });
        set(all($("[data-draw]")), { strokeDasharray: 1, strokeDashoffset: 1 });
        set(all($("[data-pop]")), { autoAlpha: 0 });
        set(all(c(plate, "label"), c(plate, "desc"), c(plate, "point"), c(plate, "tech"), c(plate, "actions")), { autoAlpha: 0 });
        set(all(c(plate, "title")), { yPercent: 108 });
      };

      const mm = gsap.matchMedia();
      mm.add(
        {
          pinned: "(min-width: 1180px) and (prefers-reduced-motion: no-preference)",
          stacked: "(max-width: 1179.98px) and (prefers-reduced-motion: no-preference)",
        },
        (ctx) => {
          const { pinned } = ctx.conditions as { pinned: boolean; stacked: boolean };
          plates.forEach(seal);

          if (pinned) {
            /* ------------------------------------------------------------
             * Wide screens: a pinned stage. The map, artifact and story
             * advance together, driven by one scrubbed timeline.
             * --------------------------------------------------------- */
            const routeEl = q("[data-droute]")[0] as unknown as SVGPathElement;
            const marker = q("[data-dmarker]")[0] as unknown as SVGGElement;
            const needle = q("[data-dneedle]")[0];
            const intro = q("[data-intro]")[0];
            const wps = q("[data-dwp]") as unknown as SVGGElement[];
            const total = routeEl.getTotalLength();
            const segLens = (q("[data-dseg]") as unknown as SVGPathElement[]).map((s) => s.getTotalLength());
            const fr = [0];
            segLens.forEach((l) => fr.push(fr[fr.length - 1] + l / total));
            fr[fr.length - 1] = 1;
            const stops = route.points;
            const T = A(n - 1) + U;

            gsap.set(plates, { autoAlpha: 0 });
            gsap.set(routeEl, { strokeDasharray: total, strokeDashoffset: total });
            wps.forEach((w) => {
              const g = w.querySelector("[data-glow]");
              if (g) gsap.set(g, { autoAlpha: 0 });
            });
            if (bar) bar.style.transform = "scaleX(0)";

            const draw = (p: number) => {
              routeEl.style.strokeDashoffset = `${total * (1 - p)}`;
              const pt = routeEl.getPointAtLength(total * p);
              marker.setAttribute("transform", `translate(${round(pt.x)} ${round(pt.y)})`);
              hudPct.forEach((el) => (el.textContent = String(Math.round(p * 100))));
              if (bar) bar.style.transform = `scaleX(${p})`;
              let idx = 0;
              for (let i = 0; i < fr.length; i++) if (p >= fr[i] - 0.004) idx = i;
              const next = stops[Math.min(idx + 1, stops.length - 1)];
              const ang = (Math.atan2(next.x - pt.x, pt.y - next.y) * 180) / Math.PI;
              if (needle) gsap.to(needle, { rotation: ang, svgOrigin: "0 0", duration: 0.5, ease: "power2.out", overwrite: true });
            };

            const tl = gsap.timeline({ defaults: { ease: "power2.inOut" } });
            const proxy = { p: 0 };

            // Stage 1 · the map reveals itself and the route starts to draw
            ft(tl, intro, { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -30, duration: 0.2, ease: "power2.in" }, 0.25);
            const legs: [number, number][] = [[0.05, A(0)]];
            for (let k = 1; k < n; k++) legs.push([A(k - 1) + EXIT_AT, A(k)]);
            legs.push([A(n - 1) + EXIT_AT, T]);
            legs.forEach(([s, e], j) => ft(tl, proxy, { p: fr[j] }, { p: fr[j + 1], duration: e - s, ease: "none", onUpdate: () => draw(proxy.p) }, s));

            // Stages 2–4 · each discovery
            projects.forEach((_, k) => {
              const plate = plates[k];
              const wp = wps[k];
              const glow = wp.querySelector("[data-glow]");
              const lit = [wp.querySelector("[data-sym]"), wp.querySelector("[data-lab]")];
              ft(tl, glow, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, ease: "power2.out" }, A(k) - 0.3);
              ft(tl, lit, { autoAlpha: 0.55 }, { autoAlpha: 1, duration: 0.25 }, A(k) - 0.3);
              buildOpen(tl, plate, A(k) - OPEN_LEAD, true);
              if (k < n - 1) {
                ft(tl, plate, { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -30, duration: 0.17, ease: "power2.in" }, A(k) + EXIT_AT);
                ft(tl, glow, { autoAlpha: 1 }, { autoAlpha: 0.35, duration: 0.3 }, A(k) + EXIT_AT);
                // Stage 5 · completion: every waypoint lit again
                ft(tl, glow, { autoAlpha: 0.35 }, { autoAlpha: 1, duration: 0.25 }, T - 0.3);
              }
            });
            tl.set({}, {}, T);

            // base map layers arrive as the stage nears the viewport
            gsap.from(q("[data-dbase]"), { autoAlpha: 0, duration: 1.1, ease: "power2.out", stagger: 0.12, scrollTrigger: { trigger: stage, start: "top 80%", toggleActions: "play none none reverse" } });
            gsap.from(q("[data-intro-in]"), { autoAlpha: 0, y: 28, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: stage, start: "top 70%", toggleActions: "play none none reverse" } });

            const sync = (time: number) => {
              const first = A(0) - OPEN_LEAD;
              setActive(time < first ? -1 : Math.min(n - 1, Math.floor((time - first) / U)));
            };
            const st = ScrollTrigger.create({
              trigger: stage,
              start: "top top",
              end: () => `+=${Math.round(T * VH_PER_UNIT * window.innerHeight)}`,
              pin: true,
              anticipatePin: 1,
              scrub: 0.6,
              animation: tl,
              invalidateOnRefresh: true,
              onUpdate: (self) => sync(self.progress * T),
              onRefresh: (self) => sync(self.progress * T),
            });
            pin.current = { st, T };
            draw(0);
            setActive(-1);
          } else {
            /* ------------------------------------------------------------
             * Narrow screens: natural scrolling down a vertical trail.
             * Each discovery opens when it arrives.
             * --------------------------------------------------------- */
            plates.forEach((plate, k) => {
              const tl = gsap.timeline({ paused: true }).timeScale(0.7);
              buildOpen(tl, plate, 0, false);
              ScrollTrigger.create({ trigger: plate, start: "top 72%", onEnter: () => tl.play(), onLeaveBack: () => tl.reverse() });
              ScrollTrigger.create({
                trigger: plate,
                start: "top 55%",
                end: "bottom 55%",
                onToggle: (self) => self.isActive && setActive(k),
                onLeaveBack: () => k === 0 && setActive(-1),
              });
            });
            const fill = q("[data-trail-fill]")[0];
            if (fill) gsap.fromTo(fill, { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: plates[0], start: "top 60%", endTrigger: plates[n - 1], end: "center 60%", scrub: 0.4 } });
            setActive(-1);
          }

          // Layout changed: positions after this scene must be measured again.
          ScrollTrigger.sort();
          ScrollTrigger.refresh();
          return () => {
            pin.current = null;
            lastActive = -2;
          };
        },
      );
    },
    { scope: root, dependencies: [projects] },
  );

  return (
    <section ref={root} id="projects" data-scene="discoveries" className="relative">
      <div data-pin-stage className="relative motion-safe:min-[1180px]:h-[100svh]">
        <div className="mx-auto h-full max-w-7xl px-5 sm:px-8">
          <div className="relative h-full">
            {/* Intro */}
            <div data-intro className="pt-28 motion-safe:min-[1180px]:absolute motion-safe:min-[1180px]:inset-y-0 motion-safe:min-[1180px]:left-0 motion-safe:min-[1180px]:flex motion-safe:min-[1180px]:w-[56%] motion-safe:min-[1180px]:flex-col motion-safe:min-[1180px]:justify-center motion-safe:min-[1180px]:pt-0">
              <div data-intro-in>
              <p className="mono flex items-center gap-3 text-amber">
                <span>
                  Waypoint{n > 1 ? "s" : ""} {pad(FIRST_DISCOVERY_WAYPOINT)}
                  {n > 1 ? `–${pad(FIRST_DISCOVERY_WAYPOINT + n - 1)}` : ""}
                </span>
                <span aria-hidden className="h-px w-8 bg-amber/50" />
                <span className="text-mist">The Discoveries</span>
              </p>
              <h2 className="display mt-7 text-[clamp(2.8rem,5.6vw,5rem)] leading-[0.96] text-ivory">
                {n === 3 ? "Three" : n} discoveries <em className="text-amber-bright">along the route.</em>
              </h2>
              <p className="mono mt-6 text-mist-dim">Follow the trail, or choose a project below</p>
              </div>
            </div>

            {/* Project navigation: always available, never only on the map */}
            <nav
              aria-label="Projects"
              className="sticky top-0 z-30 -mx-5 mt-6 flex gap-1 md:max-[1179px]:top-[5.5rem] md:motion-reduce:top-[5.5rem] overflow-x-auto bg-night/85 px-5 py-2.5 backdrop-blur-md sm:-mx-8 sm:px-8 motion-safe:min-[1180px]:absolute motion-safe:min-[1180px]:inset-x-auto motion-safe:min-[1180px]:bottom-8 motion-safe:min-[1180px]:left-0 motion-safe:min-[1180px]:top-auto motion-safe:min-[1180px]:z-20 motion-safe:min-[1180px]:mx-0 motion-safe:min-[1180px]:w-[60%] motion-safe:min-[1180px]:bg-transparent motion-safe:min-[1180px]:p-0 motion-safe:min-[1180px]:backdrop-blur-none"
            >
              {projects.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  data-pbtn={i}
                  onClick={() => goTo(i)}
                  className="group relative flex shrink-0 items-baseline gap-2.5 px-3 py-2 text-left text-[0.82rem] text-mist transition-colors hover:text-ivory aria-[current=true]:text-ivory motion-safe:min-[1180px]:pl-0 motion-safe:min-[1180px]:pr-6"
                >
                  <span className="mono text-mist-dim transition-colors group-aria-[current=true]:text-amber">{pad(i + 1)}</span>
                  <span>{p.title}</span>
                  <span aria-hidden className="absolute inset-x-3 bottom-0 h-px origin-left scale-x-0 bg-amber transition-transform duration-500 group-aria-[current=true]:scale-x-100 motion-safe:min-[1180px]:inset-x-0 motion-safe:min-[1180px]:right-6 motion-safe:min-[1180px]:left-0" />
                </button>
              ))}
            </nav>

            {/* Discoveries */}
            <div data-plates className="relative [--pad:2.5rem] md:[--pad:3.25rem] pl-[var(--pad)] mt-4 motion-safe:min-[1180px]:absolute motion-safe:min-[1180px]:inset-0 motion-safe:min-[1180px]:mt-0 motion-safe:min-[1180px]:pl-0">
              <span aria-hidden className="absolute bottom-0 left-3 top-0 w-px bg-[repeating-linear-gradient(to_bottom,rgb(242_235_221/0.3)_0_3px,transparent_3px_9px)] motion-safe:min-[1180px]:hidden">
                <span data-trail-fill className="absolute inset-0 origin-top bg-gradient-to-b from-amber to-amber/60" />
              </span>
              {projects.map((p, k) => (
                <article
                  key={p.id}
                  data-plate={k}
                  aria-labelledby={`disc-title-${p.id}`}
                  className="relative grid scroll-mt-24 gap-7 md:scroll-mt-40 py-14 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] md:items-center md:gap-10 motion-safe:min-[1180px]:absolute motion-safe:min-[1180px]:inset-0 motion-safe:min-[1180px]:pb-24 motion-safe:min-[1180px]:pt-28"
                >
                  <span
                    data-node
                    data-state="ahead"
                    aria-hidden
                    className="group absolute left-[calc(var(--pad)*-1)] top-[3.9rem] grid size-6 place-items-center motion-safe:min-[1180px]:hidden"
                  >
                    <span className="size-2.5 rotate-45 border border-ivory/35 bg-night transition-colors duration-300 group-data-[state=active]:border-amber-bright group-data-[state=active]:bg-amber group-data-[state=reached]:border-amber" />
                  </span>

                  <div className="min-w-0">
                    <ArtifactPlate project={p} index={k} total={n} />
                  </div>

                  <div className="min-w-0">
                    <p data-c="label" className="mono flex flex-wrap gap-x-2 text-amber">
                      <span>
                        Project {pad(k + 1)} / {pad(n)}
                      </span>
                      <span className="text-mist-dim">· {p.tagline}</span>
                    </p>
                    <h3 id={`disc-title-${p.id}`} className="display mt-4 overflow-hidden pb-1 text-[clamp(2.6rem,4.3vw,3.9rem)] leading-[0.95] text-ivory">
                      <span data-c="title" className="block">
                        {p.title}
                      </span>
                    </h3>
                    {p.summary ? (
                      <p data-c="desc" className="mt-5 max-w-[34rem] text-[1rem] leading-relaxed text-ivory-dim text-pretty">
                        {p.summary}
                      </p>
                    ) : null}
                    {p.features.length ? (
                      <ul className="mt-6 space-y-2.5">
                        {p.features.slice(0, 4).map((f) => (
                          <li key={f} data-c="point" className="flex gap-3 text-[0.9rem] leading-snug text-ivory-dim">
                            <span aria-hidden className="mt-[0.5em] size-1.5 shrink-0 rotate-45 bg-amber" />
                            {f}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    {p.tech.length ? (
                      <p data-c="tech" className="mono mt-6 flex flex-wrap gap-x-3 gap-y-1 text-mist">
                        {p.tech.map((t, i) => (
                          <span key={t}>
                            {i ? <span className="mr-3 text-mist-dim">/</span> : null}
                            {t}
                          </span>
                        ))}
                      </p>
                    ) : null}
                    <div data-c="actions" className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
                      <button
                        type="button"
                        onClick={() => onOpen(p.id)}
                        className="group inline-flex items-center gap-2 rounded-full border border-amber/60 bg-amber/10 px-5 py-2.5 text-sm font-medium text-amber-bright transition-[background-color,color,transform] duration-300 hover:-translate-y-0.5 hover:bg-amber hover:text-night"
                      >
                        Inspect project <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                        <span className="sr-only">: {p.title}</span>
                      </button>
                      {p.github ? (
                        <a href={p.github} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-2 text-sm text-ivory underline decoration-amber/40 underline-offset-[5px] transition-colors hover:text-amber-bright hover:decoration-amber">
                          <GithubIcon className="size-4" /> Source
                          <span className="sr-only"> code for {p.title} (opens in a new tab)</span>
                        </a>
                      ) : null}
                      {p.demo ? (
                        <a href={p.demo} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1.5 text-sm text-ivory underline decoration-amber/40 underline-offset-[5px] transition-colors hover:text-amber-bright hover:decoration-amber">
                          Live demo <ArrowUpRight className="size-3.5" />
                          <span className="sr-only"> of {p.title} (opens in a new tab)</span>
                        </a>
                      ) : null}
                    </div>
                  </div>

                  <div aria-hidden className="hidden motion-safe:min-[1180px]:block" />
                </article>
              ))}
            </div>

            {/* The expedition map: wide screens only; narrow screens use the trail */}
            <div className="pointer-events-none absolute right-0 top-0 hidden h-full w-[34%] pb-24 pt-28 motion-safe:min-[1180px]:block">
              <div className="pointer-events-auto h-full">
                <DiscoveryMap route={route} onSelect={goTo} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
