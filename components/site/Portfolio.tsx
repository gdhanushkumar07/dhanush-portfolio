"use client";

import { useEffect, useState } from "react";
import { Eye, X } from "lucide-react";
import type { PortfolioContent } from "@/lib/content";
import { loadDraft } from "@/lib/storage";
import { BackToTop, NAV_ITEMS, Navbar, ScrollProgress } from "./Chrome";
import { Hero } from "./Hero";
import { About } from "./About";
import { Projects } from "./Projects";
import { Skills } from "./Skills";
import { Achievements } from "./Achievements";
import { Contact } from "./Contact";
import { StarMark } from "./primitives";

function Footer({ content }: { content: PortfolioContent }) {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-12 sm:px-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="display flex items-center gap-2 text-3xl text-ivory">
            {content.profile.name} <StarMark className="size-3 text-amber" />
          </p>
          <p className="mt-2 text-sm text-mist">{content.profile.positioning.join(" · ")}</p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-mist">
            {NAV_ITEMS.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`} className="hover:text-ivory">
                  {n.label}
                </a>
              </li>
            ))}
            <li>
              <a href={content.resume.url} download={content.resume.downloadName} className="hover:text-ivory">
                Resume
              </a>
            </li>
          </ul>
        </nav>
      </div>
      <div className="mx-auto max-w-7xl px-5 pb-10 sm:px-8">
        <p className="text-xs text-mist-dim">
          © {new Date().getFullYear()} {content.profile.fullName}
          {content.profile.location ? ` · ${content.profile.location}` : ""}
        </p>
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
      <ScrollProgress />
      <Navbar name={data.profile.name} />
      <main id="main">
        <Hero content={data} />
        <About content={data} />
        <Projects content={data} />
        <Skills content={data} />
        <Achievements content={data} />
        <Contact content={data} />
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
