"use client";

import { useEffect, useState } from "react";
import { Eye, X } from "lucide-react";
import type { PortfolioContent } from "@/lib/content";
import { loadDraft } from "@/lib/storage";
import { BackToTop, NAV_ITEMS, ScrollProgress } from "./Chrome";
import { ExpeditionNav } from "./ExpeditionNav";
import { Basecamp } from "./Basecamp";
import { Journey } from "./Journey";
import { Moon, NightSky } from "./Scene";
import { BrandMark } from "./primitives";

/**
 * The sky behind the whole journey. Each scene has a tint layer that GSAP
 * fades in as it becomes active, so the atmosphere shifts along the route.
 */
const TINTS: Record<string, string> = {
  explorer: "radial-gradient(70% 60% at 20% 30%, rgb(40 90 120 / 0.22), transparent 70%)",
  toolkit: "radial-gradient(70% 60% at 80% 20%, rgb(90 70 150 / 0.2), transparent 70%)",
  discoveries: "radial-gradient(80% 70% at 30% 60%, rgb(30 70 160 / 0.24), transparent 70%)",
  milestones: "radial-gradient(70% 60% at 70% 70%, rgb(150 90 60 / 0.16), transparent 70%)",
  destination: "radial-gradient(80% 60% at 50% 100%, rgb(228 162 83 / 0.2), transparent 70%)",
};

function Backdrop() {
  return (
    <div data-backdrop aria-hidden className="pointer-events-none fixed inset-0 -z-10">
      <NightSky moon={false} />
      {Object.entries(TINTS).map(([k, bg]) => (
        <div key={k} data-tint={k} className="absolute inset-0 opacity-0" style={{ backgroundImage: bg }} />
      ))}
      <Moon id="journey-moon" className="absolute right-[7%] top-[9%] max-sm:right-[7%] max-sm:top-[84px]" />
    </div>
  );
}

function Footer({ content }: { content: PortfolioContent }) {
  return (
    <footer className="relative border-t border-hair">
      <div className="mx-auto max-w-7xl px-5 pb-10 pt-16 sm:px-8">
        <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
          <div className="flex items-center gap-4">
            <BrandMark className="size-12" />
            <div>
              <p className="display text-3xl leading-none text-ivory">{content.profile.name}</p>
              <p className="mt-2 text-sm text-mist">{content.profile.positioning.join(" · ")}</p>
            </div>
          </div>
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-mist">
              {NAV_ITEMS.map((n) => (
                <li key={n.id}>
                  <a href={`#${n.id}`} className="transition-colors hover:text-ivory">
                    {n.label}
                  </a>
                </li>
              ))}
              <li>
                <a href={content.resume.url} download={content.resume.downloadName} className="transition-colors hover:text-ivory">
                  Resume
                </a>
              </li>
            </ul>
          </nav>
        </div>
        <div className="mt-12 flex flex-col gap-2 border-t border-hair pt-6 sm:flex-row sm:justify-between">
          <p className="mono text-mist-dim">
            © {new Date().getFullYear()} {content.profile.fullName}
          </p>
          <p className="mono text-mist-dim">{content.profile.location ? `End of record · ${content.profile.location}` : "End of record"}</p>
        </div>
      </div>
    </footer>
  );
}

/**
 * Renders the published content. When opened with ?preview=draft, it swaps in
 * the admin draft saved in this browser's localStorage and says so loudly.
 */
export function Portfolio({ content }: { content: PortfolioContent }) {
  const [data, setData] = useState(content);
  const [preview, setPreview] = useState<null | { savedAt: string } | "missing">(null);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("preview") !== "draft") return;
    const d = loadDraft();
    if (d) {
      setData(d.content);
      setPreview({ savedAt: d.savedAt });
    } else setPreview("missing");
  }, []);

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-ivory focus:px-4 focus:py-2 focus:text-night">
        Skip to content
      </a>
      <Backdrop />
      <ScrollProgress />
      <ExpeditionNav name={data.profile.name} />
      <main id="main">
        <Basecamp content={data} />
        <Journey key={JSON.stringify(data.projects.map((p) => p.id))} content={data} />
      </main>
      <Footer content={data} />
      <BackToTop />

      {preview ? (
        <div role="status" className="fixed inset-x-3 bottom-3 z-[65] mx-auto flex max-w-2xl items-center gap-3 rounded-2xl border border-amber/50 bg-night-2/95 px-4 py-3 text-sm shadow-2xl shadow-black/50 backdrop-blur sm:bottom-6">
          <Eye className="size-4 shrink-0 text-amber" />
          <p className="min-w-0 flex-1 text-ivory-dim">
            {preview === "missing" ? (
              "No local draft found in this browser, so you're seeing the published content."
            ) : (
              <>
                <strong className="font-medium text-ivory">Draft preview.</strong> Only visible in this browser, not to visitors. Saved {new Date(preview.savedAt).toLocaleString()}.
              </>
            )}
          </p>
          <button
            type="button"
            onClick={() => window.location.assign("/")}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-line-strong px-3 py-1.5 text-xs text-ivory hover:border-amber/70"
          >
            <X className="size-3.5" /> Exit
          </button>
        </div>
      ) : null}
    </>
  );
}
