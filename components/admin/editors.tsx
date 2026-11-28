"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Check, ChevronDown, Copy, FileText, GripVertical, ImagePlus, Pencil, Plus, Star, Trash2, Upload } from "lucide-react";
import {
  ACHIEVEMENT_KINDS,
  COVER_VARIANTS,
  EMAIL_RE,
  PROJECT_CATEGORIES,
  uniqueId,
  type Achievement,
  type Education,
  type PortfolioContent,
  type Project,
  type SkillCategory,
} from "@/lib/content";
import { ProjectCover } from "@/components/site/ProjectCover";
import { Landscape, NightSky } from "@/components/site/Scene";
import { Btn, Card, IconBtn, Notice, PageTitle, ReorderButtons, StatusPill, StringList, Surface, TagInput, TextField, Toggle, move } from "./fields";

export type Update = (recipe: (d: PortfolioContent) => void) => void;
interface EditorProps {
  content: PortfolioContent;
  update: Update;
}

const urlError = (v: string) => {
  if (!v || v.startsWith("/")) return undefined;
  try {
    const u = new URL(v);
    return u.protocol === "https:" || u.protocol === "http:" ? undefined : "Use an https:// link.";
  } catch {
    return "That isn't a valid URL.";
  }
};

function Select<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly T[]; onChange: (v: T) => void }) {
  return (
    <label className="block text-[0.8rem] text-ivory-dim">
      {label}
      <select className="field mt-1.5 capitalize" value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => (
          <option key={o} value={o} className="bg-night">
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}

// ---------------------------------------------------------------------------
// Profile — split layout with a live preview of the hero
// ---------------------------------------------------------------------------

function HeroPreview({ content }: { content: PortfolioContent }) {
  const p = content.profile;
  const words = p.headline.trim().split(/\s+/);
  const tail = words.length > 4 ? words.slice(-2).join(" ") : "";
  const head = tail ? words.slice(0, -2).join(" ") : p.headline;
  return (
    <div className="relative isolate overflow-hidden border border-hair">
      <NightSky seed="preview" moon />
      <div className="relative z-10 px-6 pb-36 pt-8">
        <p className="mono text-[0.55rem] text-amber">{p.eyebrow || "Eyebrow"}</p>
        <p className="display mt-4 text-[2.6rem] leading-[0.95] text-ivory">{p.name || "Your name"}</p>
        <p className="display mt-3 max-w-[22ch] text-[1.15rem] leading-snug text-ivory-dim">
          {head} {tail ? <em className="text-amber-bright">{tail}</em> : null}
        </p>
        <p className="mt-3 text-[0.7rem] text-ivory">{p.positioning.join("  ·  ")}</p>
        <p className="mt-2 line-clamp-3 max-w-[40ch] text-[0.7rem] leading-relaxed text-mist">{p.description}</p>
        <div className="mt-4 flex gap-2">
          <span className="rounded-full bg-amber px-3 py-1.5 text-[0.65rem] font-medium text-night">{p.primaryCtaLabel || "Primary"}</span>
          <span className="rounded-full border border-ivory/20 px-3 py-1.5 text-[0.65rem] text-ivory">{p.secondaryCtaLabel || "Resume"}</span>
        </div>
      </div>
      <Landscape className="h-[150px]" />
    </div>
  );
}

export function ProfileEditor({ content, update }: EditorProps) {
  const p = content.profile;
  const set = (k: keyof typeof p) => (v: string) => update((d) => void ((d.profile as any)[k] = v));
  return (
    <>
      <PageTitle kicker="Profile · Hero" title="Hero & Profile" description="The first thing visitors see. The preview updates as you type." />
      <div className="grid gap-12 xl:grid-cols-[1fr_22rem]">
        <div className="min-w-0 space-y-10">
          <Card title="Identity" description="Your name as it appears in the hero, footer and metadata.">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label="Display name" value={p.name} onChange={set("name")} hint="The large hero heading." />
              <TextField label="Full name" value={p.fullName} onChange={set("fullName")} />
              <TextField label="Location" value={p.location} onChange={set("location")} />
            </div>
          </Card>
          <Card title="Hero copy" description="The last two words of the headline are set in amber italics.">
            <div className="space-y-5">
              <TextField label="Eyebrow" value={p.eyebrow} onChange={set("eyebrow")} hint="Separate items with ·" />
              <TextField label="Headline" value={p.headline} onChange={set("headline")} multiline rows={2} />
              <TagInput label="Professional positioning" items={p.positioning} onChange={(v) => update((d) => void (d.profile.positioning = v))} />
              <TextField label="Description" value={p.description} onChange={set("description")} multiline rows={4} />
            </div>
          </Card>
          <Card title="Buttons" description="Primary scrolls to Projects. Secondary downloads the resume.">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label="Primary button" value={p.primaryCtaLabel} onChange={set("primaryCtaLabel")} />
              <TextField label="Resume button" value={p.secondaryCtaLabel} onChange={set("secondaryCtaLabel")} />
            </div>
          </Card>
          <Card title="Search & sharing" description="Page title and description for search results and link previews.">
            <div className="space-y-4">
              <TextField label="Page title" value={content.meta.siteTitle} onChange={(v) => update((d) => void (d.meta.siteTitle = v))} />
              <TextField label="Description" value={content.meta.siteDescription} onChange={(v) => update((d) => void (d.meta.siteDescription = v))} multiline rows={3} />
              <TextField label="Site URL" mono value={content.meta.siteUrl} onChange={(v) => update((d) => void (d.meta.siteUrl = v))} error={urlError(content.meta.siteUrl)} />
            </div>
          </Card>
        </div>
        <aside className="min-w-0 xl:sticky xl:top-24 xl:self-start">
          <p className="mono mb-3 flex items-center justify-between text-mist-dim">
            <span>Live preview</span>
            <span className="flex items-center gap-1.5 text-ok">
              <span className="size-1.5 rounded-full bg-ok" /> Draft
            </span>
          </p>
          <HeroPreview content={content} />
        </aside>
      </div>
    </>
  );
}

export function AboutEditor({ content, update }: EditorProps) {
  const a = content.about;
  return (
    <>
      <PageTitle kicker="Profile · About" title="About" description="The expedition record: your mission, field notes, focus areas and highlight numbers." />
      <div className="space-y-10">
        <Card title="Heading" description="The large serif line that opens the section.">
          <TextField label="Section heading" value={a.heading} onChange={(v) => update((d) => void (d.about.heading = v))} />
        </Card>
        <Card title="Paragraphs" description="The first is shown as your mission; later ones become field notes.">
          <StringList label="Paragraphs" items={a.paragraphs} multiline onChange={(v) => update((d) => void (d.about.paragraphs = v))} placeholder="Add a paragraph" />
        </Card>
        <Card title="Focus areas" description="Shown on your identity plaque.">
          <TagInput label="Focus areas" items={a.focus} onChange={(v) => update((d) => void (d.about.focus = v))} />
        </Card>
        <Card
          title="Readings"
          description="The highlight numbers under the section. Only use figures you can back up."
          actions={
            <Btn size="sm" onClick={() => update((d) => void d.about.stats.push({ value: "", label: "" }))}>
              <Plus className="size-3.5" /> Add reading
            </Btn>
          }
        >
          <ol className="divide-y divide-hair border-y border-hair">
            {a.stats.map((s, i) => (
              <li key={i} className="grid items-end gap-3 py-4 sm:grid-cols-[2rem_8rem_1fr_auto]">
                <span className="mono pb-3.5 text-mist-dim max-sm:hidden">{String(i + 1).padStart(2, "0")}</span>
                <TextField label="Value" value={s.value} onChange={(v) => update((d) => void (d.about.stats[i].value = v))} />
                <TextField label="Label" value={s.label} onChange={(v) => update((d) => void (d.about.stats[i].label = v))} />
                <div className="flex pb-1.5">
                  <ReorderButtons index={i} length={a.stats.length} onMove={(to) => update((d) => void (d.about.stats = move(d.about.stats, i, to)))} />
                  <IconBtn label="Remove reading" className="hover:text-danger" onClick={() => update((d) => void d.about.stats.splice(i, 1))}>
                    <Trash2 className="size-3.5" />
                  </IconBtn>
                </div>
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </>
  );
}

// ---------------------------------------------------------------------------
// Projects — list of reports, plus an editing workspace with Save / Cancel
// ---------------------------------------------------------------------------

async function imageToDataUrl(file: File, maxW = 1600): Promise<string> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, maxW / bmp.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  const webp = canvas.toDataURL("image/webp", 0.82);
  return webp.startsWith("data:image/webp") ? webp : canvas.toDataURL("image/jpeg", 0.85);
}

function newProject(taken: string[]): Project {
  return {
    id: uniqueId("new-project", taken),
    title: "New project",
    tagline: "",
    categories: [],
    period: "",
    summary: "",
    description: "",
    tech: [],
    features: [],
    implementation: [],
    results: [],
    github: "",
    demo: "",
    image: "",
    cover: "default",
    featured: false,
    published: false,
  };
}

type Workspace = { mode: "edit"; index: number; draft: Project; original: Project } | { mode: "new"; draft: Project; original: Project };
const TABS = [
  { id: "details", label: "Details" },
  { id: "story", label: "Story" },
  { id: "media", label: "Links & media" },
] as const;

function ProjectWorkspace({ ws, setDraft, takenIds, onSave, onCancel }: { ws: Workspace; setDraft: (p: Project) => void; takenIds: string[]; onSave: () => void; onCancel: () => void }) {
  const p = ws.draft;
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("details");
  const fileRef = useRef<HTMLInputElement>(null);
  const [imgError, setImgError] = useState("");
  const [imgBusy, setImgBusy] = useState(false);
  const set = (recipe: (x: Project) => void) => {
    const next = structuredClone(p);
    recipe(next);
    setDraft(next);
  };
  const dirty = JSON.stringify(ws.draft) !== JSON.stringify(ws.original);
  const idTaken = takenIds.includes(p.id);
  const problems = [!p.title.trim() && "Title is required.", !p.tagline.trim() && "Tagline is required.", !p.summary.trim() && "Summary is required.", idTaken && "That ID is already used by another project.", !p.id && "ID is required."].filter(Boolean) as string[];

  const onImage = async (f?: File) => {
    setImgError("");
    if (!f) return;
    if (!f.type.startsWith("image/")) return setImgError("Choose an image file (PNG, JPG or WebP).");
    if (f.size > 8 * 1024 * 1024) return setImgError("That image is over 8 MB. Try a smaller one.");
    setImgBusy(true);
    try {
      const url = await imageToDataUrl(f);
      set((x) => void (x.image = url));
    } catch {
      setImgError("Couldn't read that image.");
    } finally {
      setImgBusy(false);
    }
  };

  return (
    <div className="animate-[rise_.4s_var(--ease-out-soft)]">
      <button type="button" onClick={onCancel} className="mono mb-6 inline-flex items-center gap-2 text-mist transition-colors hover:text-ivory">
        <ArrowLeft className="size-3.5" /> All projects
      </button>

      <div className="grid gap-8 border-b border-hair pb-8 md:grid-cols-[14rem_1fr]">
        <div className="aspect-[5/3] overflow-hidden border border-hair">
          <ProjectCover project={p} />
        </div>
        <div className="min-w-0">
          <p className="mono text-amber">{ws.mode === "new" ? "New field report" : `Field report Nº ${String(ws.index + 1).padStart(2, "0")}`}</p>
          <h2 className="display mt-2 truncate text-[2.6rem] leading-none text-ivory">{p.title || "Untitled project"}</h2>
          <p className="mt-2 text-sm text-mist">{p.tagline || "No tagline yet"}</p>
          <div className="mt-4 flex flex-wrap gap-5">
            <Toggle label="Published" description="Visible to visitors" checked={p.published} onChange={(v) => set((x) => void (x.published = v))} />
            <Toggle label="Featured" description="Large report layout" checked={p.featured} onChange={(v) => set((x) => void (x.featured = v))} />
          </div>
        </div>
      </div>

      <div role="tablist" aria-label="Project sections" className="relative mt-6 flex gap-6 border-b border-hair">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`relative -mb-px pb-3 text-sm transition-colors ${tab === t.id ? "text-ivory" : "text-mist hover:text-ivory"}`}
          >
            {t.label}
            <span className={`absolute inset-x-0 bottom-0 h-px bg-amber transition-transform duration-300 ${tab === t.id ? "scale-x-100" : "scale-x-0"}`} />
          </button>
        ))}
      </div>

      <div key={tab} role="tabpanel" className="space-y-10 pt-8 animate-[fade_.3s_ease]">
        {tab === "details" ? (
          <>
            <Card title="Basics">
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="Title" value={p.title} onChange={(v) => set((x) => void (x.title = v))} />
                <TextField label="Tagline" value={p.tagline} onChange={(v) => set((x) => void (x.tagline = v))} placeholder="e.g. Forecast Reliability Engine" />
                <TextField label="Period" value={p.period} onChange={(v) => set((x) => void (x.period = v))} placeholder="e.g. 2026" hint="Optional." />
                <TextField
                  label="ID"
                  mono
                  value={p.id}
                  onChange={(v) => set((x) => void (x.id = v.toLowerCase().replace(/[^a-z0-9-]/g, "")))}
                  error={idTaken ? "Already used by another project." : undefined}
                  hint="Lowercase letters, numbers and dashes."
                />
              </div>
            </Card>
            <Card title="Domains" description="Used by the project filter on the site.">
              <div className="flex flex-wrap gap-2">
                {PROJECT_CATEGORIES.map((c) => {
                  const on = p.categories.includes(c);
                  return (
                    <button
                      key={c}
                      type="button"
                      aria-pressed={on}
                      onClick={() => set((x) => void (x.categories = on ? x.categories.filter((y) => y !== c) : PROJECT_CATEGORIES.filter((y) => y === c || x.categories.includes(y))))}
                      className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm transition-colors ${on ? "border-amber/60 bg-amber/10 text-amber-bright" : "border-ivory/12 text-mist hover:text-ivory"}`}
                    >
                      {on ? <Check className="size-3.5" /> : null}
                      {c}
                    </button>
                  );
                })}
              </div>
            </Card>
            <Card title="Technologies">
              <TagInput label="Technologies" items={p.tech} onChange={(v) => set((x) => void (x.tech = v))} />
            </Card>
          </>
        ) : null}

        {tab === "story" ? (
          <>
            <Card title="Summary" description="Shown on the report card. One or two sentences.">
              <TextField label="Summary" value={p.summary} onChange={(v) => set((x) => void (x.summary = v))} multiline rows={2} />
            </Card>
            <Card title="Description" description="The longer overview at the top of the full report.">
              <TextField label="Description" value={p.description} onChange={(v) => set((x) => void (x.description = v))} multiline rows={5} />
            </Card>
            <Card title="Features" description="What it does.">
              <StringList label="Features" items={p.features} onChange={(v) => set((x) => void (x.features = v))} />
            </Card>
            <Card title="Implementation" description="Drawn as the architecture pipeline on the site.">
              <StringList label="Technical implementation" items={p.implementation} onChange={(v) => set((x) => void (x.implementation = v))} />
            </Card>
            <Card title="Results" description="Only verifiable outcomes.">
              <StringList label="Results" items={p.results} onChange={(v) => set((x) => void (x.results = v))} />
            </Card>
          </>
        ) : null}

        {tab === "media" ? (
          <>
            <Card title="Links" description="Leave a field empty to hide that button.">
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="GitHub URL" mono value={p.github} onChange={(v) => set((x) => void (x.github = v.trim()))} error={urlError(p.github)} />
                <TextField label="Live demo URL" mono value={p.demo} onChange={(v) => set((x) => void (x.demo = v.trim()))} error={urlError(p.demo)} />
              </div>
            </Card>
            <Card title="Cover" description="Without an image, a generated plate in the chosen style is shown.">
              <div className="grid gap-6 md:grid-cols-[1fr_15rem]">
                <div className="space-y-4">
                  <Select label="Generated cover style" value={p.cover} options={COVER_VARIANTS} onChange={(v) => set((x) => void (x.cover = v))} />
                  {p.image.startsWith("data:") ? (
                    <Notice tone="info">Using an uploaded image ({Math.round(p.image.length / 1024)} KB, embedded in the content file). Remove it to use a path or URL instead.</Notice>
                  ) : (
                    <TextField
                      label="Image path or URL"
                      mono
                      value={p.image}
                      onChange={(v) => set((x) => void (x.image = v.trim()))}
                      placeholder="/projects/skyguard.webp"
                      hint="Best: put the file in /public/projects/ and enter its path."
                      error={urlError(p.image)}
                    />
                  )}
                  <div className="flex flex-wrap gap-2">
                    <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => onImage(e.target.files?.[0]).finally(() => (e.target.value = ""))} />
                    <Btn onClick={() => fileRef.current?.click()} disabled={imgBusy}>
                      <ImagePlus className="size-4" /> {imgBusy ? "Processing…" : "Upload image"}
                    </Btn>
                    {p.image ? (
                      <Btn variant="subtle" onClick={() => set((x) => void (x.image = ""))}>
                        Remove image
                      </Btn>
                    ) : null}
                  </div>
                  {imgError ? <p className="text-sm text-danger">{imgError}</p> : null}
                </div>
                <div className="aspect-[5/3] overflow-hidden border border-hair">
                  <ProjectCover project={p} />
                </div>
              </div>
            </Card>
          </>
        ) : null}
      </div>

      {/* Sticky action bar */}
      <div className="sticky bottom-0 z-20 -mx-5 mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-hair bg-night/90 px-5 py-4 backdrop-blur sm:-mx-10 sm:px-10">
        <p className="text-xs text-mist" role="status">
          {problems.length ? <span className="text-danger">{problems[0]}</span> : dirty ? "Unsaved changes to this project." : "No changes yet."}
        </p>
        <div className="flex gap-2">
          <Btn variant="subtle" onClick={onCancel}>
            Cancel
          </Btn>
          <Btn variant="primary" onClick={onSave} disabled={!!problems.length || (!dirty && ws.mode === "edit")}>
            <Check className="size-4" /> {ws.mode === "new" ? "Add project" : "Save changes"}
          </Btn>
        </div>
      </div>
    </div>
  );
}

export function ProjectsEditor({ content, update, onDirtyChange }: EditorProps & { onDirtyChange?: (dirty: boolean) => void }) {
  const projects = content.projects;
  const [ws, setWs] = useState<Workspace | null>(null);

  const dirty = ws ? JSON.stringify(ws.draft) !== JSON.stringify(ws.original) : false;
  useEffect(() => onDirtyChange?.(dirty), [dirty, onDirtyChange]);

  const open = (i: number) => {
    const draft = structuredClone(projects[i]);
    setWs({ mode: "edit", index: i, draft, original: structuredClone(draft) });
    window.scrollTo({ top: 0 });
  };
  const create = () => {
    const draft = newProject(projects.map((x) => x.id));
    setWs({ mode: "new", draft, original: structuredClone(draft) });
    window.scrollTo({ top: 0 });
  };
  const cancel = () => {
    if (dirty && !confirm("Discard your unsaved changes to this project?")) return;
    setWs(null);
  };
  const save = () => {
    if (!ws) return;
    const d = ws.draft;
    if (ws.mode === "new") update((c) => void c.projects.push(d));
    else update((c) => void (c.projects[ws.index] = d));
    setWs(null);
  };
  const remove = (i: number) => {
    const p = projects[i];
    if (!confirm(`Delete "${p.title}"? You can unpublish it instead to keep it hidden.`)) return;
    update((d) => void d.projects.splice(i, 1));
  };
  const duplicate = (i: number) => {
    const p = projects[i];
    const copy: Project = { ...structuredClone(p), id: uniqueId(`${p.id}-copy`, projects.map((x) => x.id)), title: `${p.title} (copy)`, published: false };
    update((d) => void d.projects.splice(i + 1, 0, copy));
  };

  if (ws) {
    const taken = projects.filter((_, i) => ws.mode === "new" || i !== ws.index).map((x) => x.id);
    return <ProjectWorkspace ws={ws} setDraft={(draft) => setWs({ ...ws, draft })} takenIds={taken} onSave={save} onCancel={cancel} />;
  }

  const published = projects.filter((p) => p.published).length;
  return (
    <>
      <PageTitle
        kicker="Content · Projects"
        title="Projects"
        description={`${published} published, ${projects.length - published} hidden. The first three projects that are both published and featured appear as discoveries on the expedition, in this order. Hidden ones stay in your content file but never reach visitors.`}
        actions={
          <Btn variant="primary" onClick={create}>
            <Plus className="size-4" /> New project
          </Btn>
        }
      />
      <ol className="border-t border-hair">
        {projects.map((p, i) => (
          <li key={p.id} className="group grid grid-cols-[auto_1fr_auto] items-center gap-4 border-b border-hair py-4 transition-colors hover:bg-ivory/[0.015] sm:grid-cols-[auto_7.5rem_1fr_auto] sm:gap-5">
            <div className="flex flex-col items-center text-mist-dim">
              <IconBtn label={`Move ${p.title} up`} className="size-6" disabled={i === 0} onClick={() => update((d) => void (d.projects = move(d.projects, i, i - 1)))}>
                <ChevronDown className="size-3.5 rotate-180" />
              </IconBtn>
              <GripVertical aria-hidden className="size-3.5" />
              <IconBtn label={`Move ${p.title} down`} className="size-6" disabled={i === projects.length - 1} onClick={() => update((d) => void (d.projects = move(d.projects, i, i + 1)))}>
                <ChevronDown className="size-3.5" />
              </IconBtn>
            </div>
            <button type="button" onClick={() => open(i)} className="aspect-[5/3] overflow-hidden border border-hair max-sm:hidden" aria-label={`Edit ${p.title}`}>
              <ProjectCover project={p} className="transition-transform duration-500 group-hover:scale-105" />
            </button>
            <div className="min-w-0">
              <p className="mono text-mist-dim">
                Nº {String(i + 1).padStart(2, "0")} · {p.categories.join(" · ") || "No domain"}
              </p>
              <button type="button" onClick={() => open(i)} className="mt-1 block max-w-full truncate text-left text-[1.05rem] text-ivory transition-colors hover:text-amber-bright">
                {p.title || "Untitled"}
              </button>
              <p className="mt-0.5 truncate text-[0.8rem] text-mist">{p.tech.slice(0, 5).join(" · ") || "No technologies"}</p>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {p.published ? <StatusPill tone="ok">Published</StatusPill> : <StatusPill tone="muted">Hidden</StatusPill>}
                {p.featured ? (
                  <span className="mono inline-flex h-6 items-center gap-1 rounded-full border border-amber/30 px-2.5 text-[0.62rem] text-amber">
                    <Star className="size-3 fill-amber" /> Featured
                  </span>
                ) : null}
              </div>
            </div>
            <div className="flex items-center gap-0.5">
              <Btn size="sm" onClick={() => open(i)} className="max-sm:hidden">
                <Pencil className="size-3.5" /> Edit
              </Btn>
              <IconBtn label={`Edit ${p.title}`} className="sm:hidden" onClick={() => open(i)}>
                <Pencil className="size-3.5" />
              </IconBtn>
              <IconBtn label={`Duplicate ${p.title}`} onClick={() => duplicate(i)}>
                <Copy className="size-3.5" />
              </IconBtn>
              <IconBtn label={`Delete ${p.title}`} className="hover:text-danger" onClick={() => remove(i)}>
                <Trash2 className="size-3.5" />
              </IconBtn>
            </div>
          </li>
        ))}
      </ol>
      {!projects.length ? <p className="py-10 text-center text-sm text-mist">No projects yet. Create your first field report.</p> : null}
    </>
  );
}

// ---------------------------------------------------------------------------
// Skills — category groups
// ---------------------------------------------------------------------------

export function SkillsEditor({ content, update }: EditorProps) {
  const add = () => update((d) => void d.skills.push({ id: uniqueId("new-category", d.skills.map((s) => s.id)), name: "New category", description: "", items: [] } satisfies SkillCategory));
  return (
    <>
      <PageTitle
        kicker="Content · Skills"
        title="Skills"
        description="Each category is a region on the navigation map. Skills that also appear in a published project's technologies get an amber marker."
        actions={
          <Btn variant="primary" onClick={add}>
            <Plus className="size-4" /> New category
          </Btn>
        }
      />
      <ol className="space-y-0">
        {content.skills.map((s, i) => (
          <li key={s.id} className="grid gap-x-10 gap-y-5 border-t border-hair py-8 lg:grid-cols-[13.5rem_1fr]">
            <div className="min-w-0">
              <p className="mono flex items-center justify-between text-mist-dim">
                <span>Region {String(i + 1).padStart(2, "0")}</span>
                <span>{s.items.length} skills</span>
              </p>
              <div className="mt-3 space-y-3">
                <TextField label="Category name" value={s.name} onChange={(v) => update((d) => void (d.skills[i].name = v))} />
                <TextField label="Short description" value={s.description} onChange={(v) => update((d) => void (d.skills[i].description = v))} />
              </div>
              <div className="mt-3 flex items-center">
                <ReorderButtons index={i} length={content.skills.length} onMove={(to) => update((d) => void (d.skills = move(d.skills, i, to)))} />
                <IconBtn
                  label={`Delete ${s.name}`}
                  className="hover:text-danger"
                  onClick={() => confirm(`Delete the "${s.name}" category and its ${s.items.length} skills?`) && update((d) => void d.skills.splice(i, 1))}
                >
                  <Trash2 className="size-3.5" />
                </IconBtn>
              </div>
            </div>
            <TagInput label="Skills" items={s.items} onChange={(v) => update((d) => void (d.skills[i].items = v))} placeholder="Add a skill (comma-separated works too)" />
          </li>
        ))}
      </ol>
    </>
  );
}

// ---------------------------------------------------------------------------
// Achievements — logbook timeline
// ---------------------------------------------------------------------------

export function AchievementsEditor({ content, update }: EditorProps) {
  const [openId, setOpenId] = useState<string | null>(null);
  const add = () => {
    const id = uniqueId("achievement", content.achievements.map((a) => a.id));
    update((d) => void d.achievements.unshift({ id, title: "New achievement", organization: "", date: String(new Date().getFullYear()), kind: "hackathon", description: "", certificateUrl: "", link: "" } satisfies Achievement));
    setOpenId(id);
  };
  return (
    <>
      <PageTitle
        kicker="Content · Achievements"
        title="Achievements"
        description="The expedition logbook, shown in this order. Attach a certificate (Google Drive, Credly…) or a related project link."
        actions={
          <Btn variant="primary" onClick={add}>
            <Plus className="size-4" /> New entry
          </Btn>
        }
      />
      <ol className="relative">
        <span aria-hidden className="absolute bottom-4 left-[5px] top-4 w-px bg-gradient-to-b from-amber/50 via-hair to-transparent" />
        {content.achievements.map((a, i) => {
          const open = openId === a.id;
          return (
            <li key={a.id} className="relative pl-8">
              <span aria-hidden className={`absolute left-0 top-[1.6rem] size-[11px] rotate-45 border bg-night transition-colors ${open ? "border-amber bg-amber" : "border-amber/60"}`} />
              <div className={`border-b border-hair transition-colors ${open ? "bg-ivory/[0.02]" : ""}`}>
                <div className="flex items-center gap-2 py-3 pr-1">
                  <button type="button" onClick={() => setOpenId(open ? null : a.id)} aria-expanded={open} className="grid min-w-0 flex-1 grid-cols-[4.5rem_1fr] items-baseline gap-4 py-1.5 text-left sm:grid-cols-[6rem_1fr]">
                    <span className="mono text-mist">{a.date || "—"}</span>
                    <span className="min-w-0">
                      <span className="block truncate text-[0.95rem] text-ivory">{a.title || "Untitled"}</span>
                      <span className="block truncate text-xs text-mist-dim">
                        {a.kind} · {a.organization || "No organisation"}
                      </span>
                    </span>
                  </button>
                  <ReorderButtons index={i} length={content.achievements.length} onMove={(to) => update((d) => void (d.achievements = move(d.achievements, i, to)))} />
                  <IconBtn label={`Delete ${a.title}`} className="hover:text-danger" onClick={() => confirm(`Delete "${a.title}"?`) && update((d) => void d.achievements.splice(i, 1))}>
                    <Trash2 className="size-3.5" />
                  </IconBtn>
                  <IconBtn label={open ? "Collapse" : "Expand"} onClick={() => setOpenId(open ? null : a.id)}>
                    <ChevronDown className={`size-4 transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
                  </IconBtn>
                </div>
                <div className={`grid transition-[grid-template-rows] duration-300 ease-[var(--ease-out-soft)] ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                  <div className="overflow-hidden">
                    {open ? (
                      <div className="space-y-4 pb-6 pt-1">
                        <div className="grid gap-4 sm:grid-cols-2">
                          <TextField label="Title" value={a.title} onChange={(v) => update((d) => void (d.achievements[i].title = v))} />
                          <TextField label="Organisation" value={a.organization} onChange={(v) => update((d) => void (d.achievements[i].organization = v))} />
                          <TextField label="Date" value={a.date} onChange={(v) => update((d) => void (d.achievements[i].date = v))} placeholder="e.g. Feb 2026" />
                          <Select label="Type" value={a.kind} options={ACHIEVEMENT_KINDS} onChange={(v) => update((d) => void (d.achievements[i].kind = v))} />
                        </div>
                        <TextField label="Description" value={a.description} onChange={(v) => update((d) => void (d.achievements[i].description = v))} multiline rows={2} />
                        <div className="grid gap-4 sm:grid-cols-2">
                          <TextField label="Certificate URL" mono value={a.certificateUrl} onChange={(v) => update((d) => void (d.achievements[i].certificateUrl = v.trim()))} error={urlError(a.certificateUrl)} />
                          <TextField label="Related link" mono value={a.link} onChange={(v) => update((d) => void (d.achievements[i].link = v.trim()))} error={urlError(a.link)} />
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}

// ---------------------------------------------------------------------------

export function EducationEditor({ content, update }: EditorProps) {
  const add = () =>
    update((d) => void d.education.push({ id: uniqueId("education", d.education.map((e) => e.id)), institution: "", shortName: "", degree: "", location: "", start: "", end: "", scoreLabel: "CGPA", score: "" } satisfies Education));
  return (
    <>
      <PageTitle
        kicker="Profile · Education"
        title="Education"
        description="Shown as a ledger in the About section, most recent first."
        actions={
          <Btn variant="primary" onClick={add}>
            <Plus className="size-4" /> New entry
          </Btn>
        }
      />
      <div className="space-y-10">
        {content.education.map((e, i) => {
          const set = (k: keyof Education) => (v: string) => update((d) => void ((d.education[i] as any)[k] = v));
          return (
            <Card
              key={e.id}
              title={e.shortName || e.institution || "New entry"}
              description={[e.start && e.end ? `${e.start} – ${e.end}` : e.end, e.score].filter(Boolean).join(" · ") || "Not filled in yet"}
              actions={
                <div className="flex items-center">
                  <ReorderButtons index={i} length={content.education.length} onMove={(to) => update((d) => void (d.education = move(d.education, i, to)))} />
                  <IconBtn label="Delete entry" className="hover:text-danger" onClick={() => confirm("Delete this education entry?") && update((d) => void d.education.splice(i, 1))}>
                    <Trash2 className="size-3.5" />
                  </IconBtn>
                </div>
              }
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="Institution" value={e.institution} onChange={set("institution")} />
                <TextField label="Short name" value={e.shortName} onChange={set("shortName")} />
                <TextField label="Degree" value={e.degree} onChange={set("degree")} />
                <TextField label="Location" value={e.location} onChange={set("location")} />
                <div className="grid grid-cols-2 gap-4">
                  <TextField label="Start year" value={e.start} onChange={set("start")} />
                  <TextField label="Graduation year" value={e.end} onChange={set("end")} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <TextField label="Score label" value={e.scoreLabel} onChange={set("scoreLabel")} placeholder="CGPA" />
                  <TextField label="Score" value={e.score} onChange={set("score")} placeholder="9.53 / 10" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}

export function SocialEditor({ content, update }: EditorProps) {
  const s = content.social;
  return (
    <>
      <PageTitle kicker="Settings · Social" title="Social Links" description="Shown in the Connect section and structured data. Leave a field empty to hide that link." />
      <div className="space-y-10">
        <Card title="Profiles">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="GitHub" mono value={s.github} onChange={(v) => update((d) => void (d.social.github = v.trim()))} error={urlError(s.github)} />
            <TextField label="LinkedIn" mono value={s.linkedin} onChange={(v) => update((d) => void (d.social.linkedin = v.trim()))} error={urlError(s.linkedin)} />
            <TextField label="LeetCode" mono value={s.leetcode} onChange={(v) => update((d) => void (d.social.leetcode = v.trim()))} error={urlError(s.leetcode)} />
          </div>
        </Card>
        <Card title="Email">
          <TextField label="Email" type="email" mono value={s.email} onChange={(v) => update((d) => void (d.social.email = v.trim()))} error={s.email && !EMAIL_RE.test(s.email) ? "That email address doesn't look right." : undefined} />
        </Card>
      </div>
    </>
  );
}

export function ContactEditor({ content, update }: EditorProps) {
  const c = content.contact;
  const endpointSet = Boolean(process.env.NEXT_PUBLIC_FORMSPREE_ENDPOINT);
  return (
    <>
      <PageTitle kicker="Settings · Contact" title="Contact Information" description="The Send-a-signal section copy, and where messages go." />
      <div className="space-y-10">
        <Card title="Section copy">
          <div className="space-y-4">
            <TextField label="Heading" value={c.heading} onChange={(v) => update((d) => void (d.contact.heading = v))} />
            <TextField label="Intro" value={c.intro} onChange={(v) => update((d) => void (d.contact.intro = v))} multiline rows={3} />
            <TextField label="Availability line" value={c.availability} onChange={(v) => update((d) => void (d.contact.availability = v))} hint="Leave empty to hide the status line." />
          </div>
        </Card>
        <Card title="Contact email" description="Shown with a copy button and used for the email fallback.">
          <TextField
            label="Email"
            type="email"
            mono
            value={content.social.email}
            onChange={(v) => update((d) => void (d.social.email = v.trim()))}
            error={content.social.email && !EMAIL_RE.test(content.social.email) ? "That email address doesn't look right." : undefined}
          />
        </Card>
        <Card title="Form delivery" description="Set in the build environment, not in the content file.">
          {endpointSet ? (
            <Notice tone="ok" title="Formspree is configured for this build">
              Messages are delivered to the inbox on your Formspree form.
            </Notice>
          ) : (
            <Notice tone="warn" title="Formspree isn't configured for this build">
              The public form opens the visitor&apos;s email app instead. Add <code className="font-mono text-xs text-ivory">NEXT_PUBLIC_FORMSPREE_ENDPOINT</code> in Vercel → Settings → Environment Variables, then redeploy.
            </Notice>
          )}
        </Card>
      </div>
    </>
  );
}

// ---------------------------------------------------------------------------
// Resume & Files
// ---------------------------------------------------------------------------

function fmtSize(n: number) {
  return n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;
}

export function ResumeEditor({
  content,
  update,
  upload,
  onUpload,
  onClearUpload,
  onDownloadUpload,
}: EditorProps & {
  upload: { name: string; size: number; dataUrl: string; savedAt?: string } | null;
  onUpload: (f: File, onProgress: (pct: number) => void) => Promise<string | null>;
  onClearUpload: () => void;
  onDownloadUpload: () => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [err, setErr] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  const [showing, setShowing] = useState<"current" | "upload">(upload ? "upload" : "current");
  const [blobUrl, setBlobUrl] = useState("");
  const [current, setCurrent] = useState<{ size?: number; modified?: string; ok: boolean } | null>(null);

  useEffect(() => {
    let alive = true;
    fetch(content.resume.url, { method: "HEAD" })
      .then((r) => alive && setCurrent({ ok: r.ok, size: Number(r.headers.get("content-length")) || undefined, modified: r.headers.get("last-modified") ?? undefined }))
      .catch(() => alive && setCurrent({ ok: false }));
    return () => {
      alive = false;
    };
  }, [content.resume.url]);

  useEffect(() => {
    if (!upload) {
      setBlobUrl("");
      setShowing("current");
      return;
    }
    let url = "";
    fetch(upload.dataUrl)
      .then((r) => r.blob())
      .then((b) => setBlobUrl((url = URL.createObjectURL(b))));
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [upload]);

  const fileName = useMemo(() => content.resume.url.split("/").pop() || "resume.pdf", [content.resume.url]);
  const base = showing === "upload" && blobUrl ? blobUrl : content.resume.url;
  const src = `${base}#toolbar=0&navpanes=0&view=FitH`;

  const pick = async (f?: File) => {
    if (!f) return;
    setErr("");
    setProgress(0);
    const problem = await onUpload(f, setProgress);
    setProgress(problem ? null : 100);
    setTimeout(() => setProgress(null), 900);
    if (problem) setErr(problem);
    else setShowing("upload");
  };

  return (
    <>
      <PageTitle kicker="Assets · Resume" title="Resume & Files" description="The PDF behind every Download Resume button on the site." />

      <div className="grid gap-10 xl:grid-cols-[1fr_24rem]">
        <div className="min-w-0 space-y-10">
          {/* File cards */}
          <div className="grid gap-4 sm:grid-cols-2">
            <Surface className="p-5">
              <p className="mono flex items-center justify-between text-mist-dim">
                <span>Published file</span>
                {current?.ok === false ? <span className="text-danger">Not found</span> : <span className="text-ok">Live</span>}
              </p>
              <div className="mt-4 flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center border border-hair bg-night text-amber">
                  <FileText className="size-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm text-ivory">{fileName}</p>
                  <p className="mono mt-1 text-mist-dim">
                    PDF{current?.size ? ` · ${fmtSize(current.size)}` : ""}
                    {current?.modified ? ` · ${new Date(current.modified).toLocaleDateString(undefined, { dateStyle: "medium" })}` : ""}
                  </p>
                </div>
              </div>
            </Surface>
            <Surface className={`p-5 ${upload ? "border-amber/30" : "border-dashed"}`}>
              <p className="mono flex items-center justify-between text-mist-dim">
                <span>Replacement</span>
                {upload ? <span className="text-amber">Ready to export</span> : <span>None</span>}
              </p>
              {upload ? (
                <div className="mt-4 flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center border border-amber/30 bg-amber/10 text-amber">
                    <FileText className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm text-ivory">{upload.name}</p>
                    <p className="mono mt-1 text-mist-dim">
                      PDF · {fmtSize(upload.size)}
                      {upload.savedAt ? ` · ${new Date(upload.savedAt).toLocaleDateString(undefined, { dateStyle: "medium" })}` : ""}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="mt-4 text-sm leading-relaxed text-mist">Upload a new PDF to preview it here before replacing the published one.</p>
              )}
            </Surface>
          </div>

          <div>
            <input ref={fileRef} type="file" accept="application/pdf" className="hidden" onChange={(e) => pick(e.target.files?.[0]).finally(() => (e.target.value = ""))} />
            <div className="flex flex-wrap gap-2">
              <Btn variant="primary" onClick={() => fileRef.current?.click()} disabled={progress !== null && progress < 100}>
                <Upload className="size-4" /> {upload ? "Replace upload" : "Upload new PDF"}
              </Btn>
              {upload ? (
                <>
                  <Btn onClick={onDownloadUpload}>Download for repository</Btn>
                  <Btn variant="subtle" onClick={onClearUpload}>
                    Discard
                  </Btn>
                </>
              ) : null}
            </div>
            {progress !== null ? (
              <div className="mt-4" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Upload progress">
                <div className="h-[2px] w-full overflow-hidden bg-hair">
                  <div className="h-full bg-amber transition-[width] duration-300" style={{ width: `${progress}%` }} />
                </div>
                <p className="mono mt-2 text-mist-dim">{progress < 100 ? `Reading file · ${progress}%` : "Ready"}</p>
              </div>
            ) : null}
            {err ? (
              <div className="mt-4">
                <Notice tone="error">{err}</Notice>
              </div>
            ) : null}
          </div>

          <Card title="Download settings" description="Where the file lives and what visitors' downloads are called.">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label="File path" mono value={content.resume.url} onChange={(v) => update((d) => void (d.resume.url = v.trim()))} hint="A file in /public, or an https link." error={urlError(content.resume.url)} />
              <TextField label="Download name" mono value={content.resume.downloadName} onChange={(v) => update((d) => void (d.resume.downloadName = v.trim()))} />
            </div>
          </Card>

          <Card title="How replacing works" description="A static site can't overwrite its own files.">
            <ol className="space-y-4">
              {[
                ["Upload", "Choose the new PDF. It stays in this browser so you can preview it."],
                ["Download", <>Save it with <span className="font-mono text-xs text-ivory">Download for repository</span>. It keeps the name <span className="font-mono text-xs text-ivory">{fileName}</span>.</>],
                ["Replace & deploy", <>Put it at <span className="font-mono text-xs text-ivory">public/{fileName}</span>, commit and push. Vercel serves it after the next deploy.</>],
              ].map(([t, d], i) => (
                <li key={i} className="grid grid-cols-[2rem_1fr] gap-3">
                  <span className="mono grid size-7 place-items-center rounded-full border border-hair text-amber">{i + 1}</span>
                  <div>
                    <p className="text-sm text-ivory">{t}</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-mist">{d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </div>

        <aside className="min-w-0 xl:sticky xl:top-24 xl:self-start">
          <div className="mb-3 flex items-center justify-between">
            <p className="mono text-mist-dim">Preview</p>
            {upload ? (
              <div className="flex rounded-full border border-hair p-0.5 text-xs">
                {(["current", "upload"] as const).map((k) => (
                  <button key={k} type="button" onClick={() => setShowing(k)} className={`rounded-full px-3 py-1 transition-colors ${showing === k ? "bg-ivory text-night" : "text-mist hover:text-ivory"}`}>
                    {k === "current" ? "Published" : "Uploaded"}
                  </button>
                ))}
              </div>
            ) : (
              <a href={content.resume.url} target="_blank" rel="noreferrer" className="mono text-amber hover:text-amber-bright">
                Open ↗
              </a>
            )}
          </div>
          <div className="relative aspect-[1/1.3] max-h-[70vh] w-full overflow-hidden border border-hair bg-[#e9e6df] shadow-[0_30px_60px_-30px_rgb(0_0_0/0.8)]">
            <iframe key={src} title="Resume preview" src={src} className="absolute inset-0 h-full w-full" />
          </div>
        </aside>
      </div>
    </>
  );
}
