"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Copy, ImagePlus, Plus, Trash2, Upload } from "lucide-react";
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
import { Btn, Card, IconBtn, Notice, PageTitle, ReorderButtons, StringList, TagInput, TextField, Toggle, move } from "./fields";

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
    <label className="block text-sm text-ivory-dim">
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

export function ProfileEditor({ content, update }: EditorProps) {
  const p = content.profile;
  const set = (k: keyof typeof p) => (v: string) => update((d) => void ((d.profile as any)[k] = v));
  return (
    <>
      <PageTitle title="Hero & Profile" description="The first thing visitors see: your name, headline and the two hero buttons." />
      <div className="space-y-5">
        <Card title="Identity">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Display name (hero heading)" value={p.name} onChange={set("name")} />
            <TextField label="Full name" value={p.fullName} onChange={set("fullName")} hint="Used in the footer, metadata and structured data." />
            <TextField label="Location" value={p.location} onChange={set("location")} />
          </div>
        </Card>
        <Card title="Hero copy">
          <div className="space-y-4">
            <TextField label="Eyebrow" value={p.eyebrow} onChange={set("eyebrow")} hint="Small uppercase line above your name. Separate items with ·" />
            <TextField label="Headline" value={p.headline} onChange={set("headline")} multiline rows={2} hint="The last two words are highlighted in amber." />
            <TagInput label="Professional positioning" items={p.positioning} onChange={(v) => update((d) => void (d.profile.positioning = v))} />
            <TextField label="Description" value={p.description} onChange={set("description")} multiline rows={4} />
          </div>
        </Card>
        <Card title="Call-to-action buttons" description="The primary button scrolls to Projects; the secondary downloads your resume.">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Primary button text" value={p.primaryCtaLabel} onChange={set("primaryCtaLabel")} />
            <TextField label="Resume button text" value={p.secondaryCtaLabel} onChange={set("secondaryCtaLabel")} />
          </div>
        </Card>
        <Card title="Site metadata" description="Search results and link previews.">
          <div className="space-y-4">
            <TextField label="Page title" value={content.meta.siteTitle} onChange={(v) => update((d) => void (d.meta.siteTitle = v))} />
            <TextField label="Description" value={content.meta.siteDescription} onChange={(v) => update((d) => void (d.meta.siteDescription = v))} multiline rows={3} />
            <TextField label="Site URL" value={content.meta.siteUrl} onChange={(v) => update((d) => void (d.meta.siteUrl = v))} error={urlError(content.meta.siteUrl)} />
          </div>
        </Card>
      </div>
    </>
  );
}

export function AboutEditor({ content, update }: EditorProps) {
  const a = content.about;
  return (
    <>
      <PageTitle title="About" description="Your summary, focus areas and the highlight numbers under the About section." />
      <div className="space-y-5">
        <Card>
          <div className="space-y-5">
            <TextField label="Section heading" value={a.heading} onChange={(v) => update((d) => void (d.about.heading = v))} />
            <StringList label="Paragraphs" items={a.paragraphs} multiline onChange={(v) => update((d) => void (d.about.paragraphs = v))} placeholder="Add a paragraph" hint="The first paragraph is shown larger." />
            <TagInput label="Focus areas" items={a.focus} onChange={(v) => update((d) => void (d.about.focus = v))} />
          </div>
        </Card>
        <Card
          title="Highlight numbers"
          description="Only use figures you can back up."
          actions={
            <Btn onClick={() => update((d) => void d.about.stats.push({ value: "", label: "" }))}>
              <Plus className="size-4" /> Add number
            </Btn>
          }
        >
          <ul className="space-y-3">
            {a.stats.map((s, i) => (
              <li key={i} className="grid items-end gap-3 sm:grid-cols-[8rem_1fr_auto]">
                <TextField label="Value" value={s.value} onChange={(v) => update((d) => void (d.about.stats[i].value = v))} />
                <TextField label="Label" value={s.label} onChange={(v) => update((d) => void (d.about.stats[i].label = v))} />
                <div className="flex pb-1">
                  <ReorderButtons index={i} length={a.stats.length} onMove={(to) => update((d) => void (d.about.stats = move(d.about.stats, i, to)))} />
                  <IconBtn label="Remove number" className="hover:text-danger" onClick={() => update((d) => void d.about.stats.splice(i, 1))}>
                    <Trash2 className="size-3.5" />
                  </IconBtn>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}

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

export function ProjectsEditor({ content, update }: EditorProps) {
  const projects = content.projects;
  const [selId, setSelId] = useState(projects[0]?.id ?? "");
  const idx = Math.max(0, projects.findIndex((p) => p.id === selId));
  const p = projects[idx];
  const fileRef = useRef<HTMLInputElement>(null);
  const [imgError, setImgError] = useState("");
  const editorRef = useRef<HTMLDivElement>(null);

  const setP = (recipe: (x: Project) => void) => update((d) => recipe(d.projects[idx]));

  const add = () => {
    const np = newProject(projects.map((x) => x.id));
    update((d) => void d.projects.push(np));
    setSelId(np.id);
    setTimeout(() => editorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };
  const remove = () => {
    if (!p || !confirm(`Delete "${p.title}"? You can unpublish it instead to keep it hidden.`)) return;
    const next = projects[idx + 1] ?? projects[idx - 1];
    update((d) => void d.projects.splice(idx, 1));
    setSelId(next?.id ?? "");
  };
  const duplicate = () => {
    if (!p) return;
    const copy: Project = { ...structuredClone(p), id: uniqueId(`${p.id}-copy`, projects.map((x) => x.id)), title: `${p.title} (copy)`, published: false };
    update((d) => void d.projects.splice(idx + 1, 0, copy));
    setSelId(copy.id);
  };

  const onImage = async (f?: File) => {
    setImgError("");
    if (!f) return;
    if (!f.type.startsWith("image/")) return setImgError("Choose an image file (PNG, JPG or WebP).");
    if (f.size > 8 * 1024 * 1024) return setImgError("That image is over 8 MB. Try a smaller one.");
    try {
      const url = await imageToDataUrl(f);
      setP((x) => void (x.image = url));
    } catch {
      setImgError("Couldn't read that image.");
    }
  };

  return (
    <>
      <PageTitle
        title="Projects"
        description="Featured projects get the large editorial layout; other published projects appear in a compact grid. Unpublished projects stay in the file but are hidden from visitors."
        actions={
          <Btn variant="primary" onClick={add}>
            <Plus className="size-4" /> Add project
          </Btn>
        }
      />
      <div className="grid gap-5 xl:grid-cols-[18rem_1fr]">
        <Card>
          <ol className="space-y-1.5">
            {projects.map((x, i) => (
              <li key={x.id} className={`flex items-center gap-1 rounded-xl border p-1.5 pl-3 ${x.id === p?.id ? "border-amber/50 bg-amber/5" : "border-transparent hover:bg-white/[0.03]"}`}>
                <button type="button" onClick={() => setSelId(x.id)} className="min-w-0 flex-1 py-1 text-left" aria-current={x.id === p?.id ? "true" : undefined}>
                  <span className="block truncate text-sm text-ivory">{x.title || "Untitled"}</span>
                  <span className="mt-0.5 flex items-center gap-2 text-[0.7rem] text-mist-dim">
                    {x.published ? <span className="text-ok">Published</span> : <span>Hidden</span>}
                    {x.featured ? <span className="text-amber">Featured</span> : null}
                  </span>
                </button>
                <ReorderButtons index={i} length={projects.length} onMove={(to) => update((d) => void (d.projects = move(d.projects, i, to)))} />
              </li>
            ))}
          </ol>
          {!projects.length ? <p className="text-sm text-mist">No projects yet.</p> : null}
        </Card>

        {p ? (
          <div ref={editorRef} className="min-w-0 scroll-mt-24 space-y-5">
            <Card
              title={p.title || "Untitled project"}
              actions={
                <>
                  <Btn onClick={duplicate}>
                    <Copy className="size-4" /> Duplicate
                  </Btn>
                  <Btn variant="danger" onClick={remove}>
                    <Trash2 className="size-4" /> Delete
                  </Btn>
                </>
              }
            >
              <div className="flex flex-wrap gap-6">
                <Toggle label="Published" description="Visible on the public site" checked={p.published} onChange={(v) => setP((x) => void (x.published = v))} />
                <Toggle label="Featured" description="Large editorial layout" checked={p.featured} onChange={(v) => setP((x) => void (x.featured = v))} />
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <TextField label="Title" value={p.title} onChange={(v) => setP((x) => void (x.title = v))} />
                <TextField label="Tagline" value={p.tagline} onChange={(v) => setP((x) => void (x.tagline = v))} placeholder="e.g. Forecast Reliability Engine" />
                <TextField label="Period (optional)" value={p.period} onChange={(v) => setP((x) => void (x.period = v))} placeholder="e.g. Mar 2026" />
                <TextField
                  label="ID"
                  value={p.id}
                  onChange={(v) => {
                    const id = v.toLowerCase().replace(/[^a-z0-9-]/g, "");
                    setP((x) => void (x.id = id));
                    setSelId(id);
                  }}
                  hint="Lowercase letters, numbers and dashes. Must be unique."
                />
              </div>
              <fieldset className="mt-5">
                <legend className="text-sm text-ivory-dim">Domains (used by the project filter)</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {PROJECT_CATEGORIES.map((c) => {
                    const on = p.categories.includes(c);
                    return (
                      <button
                        key={c}
                        type="button"
                        aria-pressed={on}
                        onClick={() => setP((x) => void (x.categories = on ? x.categories.filter((y) => y !== c) : PROJECT_CATEGORIES.filter((y) => y === c || x.categories.includes(y))))}
                        className={`rounded-full border px-3.5 py-1.5 text-sm ${on ? "border-amber bg-amber/10 text-amber-bright" : "border-line-strong text-mist hover:text-ivory"}`}
                      >
                        {c}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            </Card>

            <Card title="Story">
              <div className="space-y-4">
                <TextField label="Summary" value={p.summary} onChange={(v) => setP((x) => void (x.summary = v))} multiline rows={2} hint="One or two sentences shown on the project card." />
                <TextField label="Description" value={p.description} onChange={(v) => setP((x) => void (x.description = v))} multiline rows={4} hint="The longer overview at the top of the case study." />
                <TagInput label="Technologies" items={p.tech} onChange={(v) => setP((x) => void (x.tech = v))} />
                <StringList label="Features" items={p.features} onChange={(v) => setP((x) => void (x.features = v))} hint="The first three also appear on the card." />
                <StringList label="Technical implementation" items={p.implementation} onChange={(v) => setP((x) => void (x.implementation = v))} />
                <StringList label="Results" items={p.results} onChange={(v) => setP((x) => void (x.results = v))} hint="Only verifiable outcomes." />
              </div>
            </Card>

            <Card title="Links">
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="GitHub URL" value={p.github} onChange={(v) => setP((x) => void (x.github = v.trim()))} error={urlError(p.github)} hint="Leave empty to hide the button." />
                <TextField label="Live demo URL" value={p.demo} onChange={(v) => setP((x) => void (x.demo = v.trim()))} error={urlError(p.demo)} hint="Leave empty to hide the button." />
              </div>
            </Card>

            <Card title="Image" description="Without an image, a generated cover in the chosen style is shown.">
              <div className="grid gap-5 md:grid-cols-[1fr_16rem]">
                <div className="space-y-4">
                  <Select label="Generated cover style" value={p.cover} options={COVER_VARIANTS} onChange={(v) => setP((x) => void (x.cover = v))} />
                  {p.image.startsWith("data:") ? (
                    <Notice>Using an uploaded image. Remove it to enter a path or URL instead.</Notice>
                  ) : (
                    <TextField
                      label="Image path or URL"
                      value={p.image}
                      onChange={(v) => setP((x) => void (x.image = v.trim()))}
                      placeholder="/projects/skyguard.webp"
                      hint="Best: put the file in /public/projects/ and enter its path."
                      error={urlError(p.image)}
                    />
                  )}
                  <div className="flex flex-wrap gap-2">
                    <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => onImage(e.target.files?.[0]).finally(() => (e.target.value = ""))} />
                    <Btn onClick={() => fileRef.current?.click()}>
                      <ImagePlus className="size-4" /> Upload image
                    </Btn>
                    {p.image ? (
                      <Btn variant="subtle" onClick={() => setP((x) => void (x.image = ""))}>
                        Remove image
                      </Btn>
                    ) : null}
                  </div>
                  {imgError ? <p className="text-sm text-danger">{imgError}</p> : null}
                  {p.image.startsWith("data:") ? (
                    <p className="text-xs leading-relaxed text-mist-dim">Uploads are resized and embedded in the content JSON ({Math.round(p.image.length / 1024)} KB). That works, but a file in /public keeps the JSON small.</p>
                  ) : null}
                </div>
                <div className="aspect-[5/3] overflow-hidden rounded-xl border border-line">
                  <ProjectCover project={p} />
                </div>
              </div>
            </Card>
          </div>
        ) : null}
      </div>
    </>
  );
}

// ---------------------------------------------------------------------------

export function SkillsEditor({ content, update }: EditorProps) {
  const add = () =>
    update((d) => void d.skills.push({ id: uniqueId("new-category", d.skills.map((s) => s.id)), name: "New category", description: "", items: [] } satisfies SkillCategory));
  return (
    <>
      <PageTitle
        title="Skills"
        description="Each category becomes a node in the skills constellation. Skills that also appear in a published project's technologies get an amber dot."
        actions={
          <Btn variant="primary" onClick={add}>
            <Plus className="size-4" /> Add category
          </Btn>
        }
      />
      <div className="space-y-5">
        {content.skills.map((s, i) => (
          <Card
            key={s.id}
            title={s.name || "Untitled category"}
            description={`${s.items.length} skills`}
            actions={
              <>
                <ReorderButtons index={i} length={content.skills.length} onMove={(to) => update((d) => void (d.skills = move(d.skills, i, to)))} />
                <IconBtn
                  label={`Delete ${s.name}`}
                  className="hover:text-danger"
                  onClick={() => confirm(`Delete the "${s.name}" category and its ${s.items.length} skills?`) && update((d) => void d.skills.splice(i, 1))}
                >
                  <Trash2 className="size-4" />
                </IconBtn>
              </>
            }
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label="Category name" value={s.name} onChange={(v) => update((d) => void (d.skills[i].name = v))} />
              <TextField label="Short description" value={s.description} onChange={(v) => update((d) => void (d.skills[i].description = v))} />
            </div>
            <div className="mt-4">
              <TagInput label="Skills" items={s.items} onChange={(v) => update((d) => void (d.skills[i].items = v))} placeholder="Add a skill (comma-separated works too)" />
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}

// ---------------------------------------------------------------------------

function Collapsible({ title, meta, children, actions, defaultOpen = false }: { title: string; meta?: string; children: React.ReactNode; actions: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <li className="rounded-2xl border border-line bg-surface/50">
      <div className="flex items-center gap-2 p-2 pl-4">
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex min-w-0 flex-1 items-center gap-3 py-2 text-left">
          <ChevronDown className={`size-4 shrink-0 text-mist transition-transform ${open ? "" : "-rotate-90"}`} />
          <span className="min-w-0">
            <span className="block truncate text-sm text-ivory">{title}</span>
            {meta ? <span className="block truncate text-xs text-mist-dim">{meta}</span> : null}
          </span>
        </button>
        <div className="flex shrink-0 items-center">{actions}</div>
      </div>
      {open ? <div className="border-t border-line p-5">{children}</div> : null}
    </li>
  );
}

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
        title="Achievements"
        description="Shown as a timeline in this order. Attach a certificate link (Google Drive, Credly…) or a project link."
        actions={
          <Btn variant="primary" onClick={add}>
            <Plus className="size-4" /> Add achievement
          </Btn>
        }
      />
      <ul className="space-y-3">
        {content.achievements.map((a, i) => (
          <Collapsible
            key={a.id}
            defaultOpen={a.id === openId}
            title={a.title || "Untitled"}
            meta={[a.date, a.organization].filter(Boolean).join(" · ")}
            actions={
              <>
                <ReorderButtons index={i} length={content.achievements.length} onMove={(to) => update((d) => void (d.achievements = move(d.achievements, i, to)))} />
                <IconBtn label={`Delete ${a.title}`} className="hover:text-danger" onClick={() => confirm(`Delete "${a.title}"?`) && update((d) => void d.achievements.splice(i, 1))}>
                  <Trash2 className="size-4" />
                </IconBtn>
              </>
            }
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label="Title" value={a.title} onChange={(v) => update((d) => void (d.achievements[i].title = v))} />
              <TextField label="Organisation" value={a.organization} onChange={(v) => update((d) => void (d.achievements[i].organization = v))} />
              <TextField label="Date" value={a.date} onChange={(v) => update((d) => void (d.achievements[i].date = v))} placeholder="e.g. Feb 2026" />
              <Select label="Type" value={a.kind} options={ACHIEVEMENT_KINDS} onChange={(v) => update((d) => void (d.achievements[i].kind = v))} />
            </div>
            <div className="mt-4 space-y-4">
              <TextField label="Description" value={a.description} onChange={(v) => update((d) => void (d.achievements[i].description = v))} multiline rows={2} />
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="Certificate URL" value={a.certificateUrl} onChange={(v) => update((d) => void (d.achievements[i].certificateUrl = v.trim()))} error={urlError(a.certificateUrl)} />
                <TextField label="Related link" value={a.link} onChange={(v) => update((d) => void (d.achievements[i].link = v.trim()))} error={urlError(a.link)} />
              </div>
            </div>
          </Collapsible>
        ))}
      </ul>
    </>
  );
}

export function EducationEditor({ content, update }: EditorProps) {
  const add = () =>
    update(
      (d) =>
        void d.education.push({ id: uniqueId("education", d.education.map((e) => e.id)), institution: "", shortName: "", degree: "", location: "", start: "", end: "", scoreLabel: "CGPA", score: "" } satisfies Education),
    );
  return (
    <>
      <PageTitle
        title="Education"
        description="Shown in the About section."
        actions={
          <Btn variant="primary" onClick={add}>
            <Plus className="size-4" /> Add entry
          </Btn>
        }
      />
      <div className="space-y-5">
        {content.education.map((e, i) => {
          const set = (k: keyof Education) => (v: string) => update((d) => void ((d.education[i] as any)[k] = v));
          return (
            <Card
              key={e.id}
              title={e.institution || "New entry"}
              actions={
                <>
                  <ReorderButtons index={i} length={content.education.length} onMove={(to) => update((d) => void (d.education = move(d.education, i, to)))} />
                  <IconBtn label="Delete entry" className="hover:text-danger" onClick={() => confirm("Delete this education entry?") && update((d) => void d.education.splice(i, 1))}>
                    <Trash2 className="size-4" />
                  </IconBtn>
                </>
              }
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="Institution" value={e.institution} onChange={set("institution")} />
                <TextField label="Short name" value={e.shortName} onChange={set("shortName")} />
                <TextField label="Degree" value={e.degree} onChange={set("degree")} />
                <TextField label="Location" value={e.location} onChange={set("location")} />
                <TextField label="Start year" value={e.start} onChange={set("start")} />
                <TextField label="Graduation year" value={e.end} onChange={set("end")} />
                <TextField label="Score label" value={e.scoreLabel} onChange={set("scoreLabel")} placeholder="CGPA" />
                <TextField label="Score" value={e.score} onChange={set("score")} placeholder="9.53 / 10" />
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
      <PageTitle title="Social Links" description="Used in the Connect section. Leave a field empty to hide that link." />
      <Card>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="GitHub" value={s.github} onChange={(v) => update((d) => void (d.social.github = v.trim()))} error={urlError(s.github)} />
          <TextField label="LinkedIn" value={s.linkedin} onChange={(v) => update((d) => void (d.social.linkedin = v.trim()))} error={urlError(s.linkedin)} />
          <TextField label="LeetCode" value={s.leetcode} onChange={(v) => update((d) => void (d.social.leetcode = v.trim()))} error={urlError(s.leetcode)} />
          <TextField label="Email" type="email" value={s.email} onChange={(v) => update((d) => void (d.social.email = v.trim()))} error={s.email && !EMAIL_RE.test(s.email) ? "That email address doesn't look right." : undefined} />
        </div>
      </Card>
    </>
  );
}

export function ContactEditor({ content, update }: EditorProps) {
  const c = content.contact;
  const endpointSet = Boolean(process.env.NEXT_PUBLIC_FORMSPREE_ENDPOINT);
  return (
    <>
      <PageTitle title="Contact Information" description="The Connect section copy and the address messages are sent to." />
      <div className="space-y-5">
        <Card>
          <div className="space-y-4">
            <TextField label="Heading" value={c.heading} onChange={(v) => update((d) => void (d.contact.heading = v))} />
            <TextField label="Intro" value={c.intro} onChange={(v) => update((d) => void (d.contact.intro = v))} multiline rows={3} />
            <TextField label="Availability line" value={c.availability} onChange={(v) => update((d) => void (d.contact.availability = v))} hint="Leave empty to hide the green status pill." />
            <TextField
              label="Contact email"
              type="email"
              value={content.social.email}
              onChange={(v) => update((d) => void (d.social.email = v.trim()))}
              error={content.social.email && !EMAIL_RE.test(content.social.email) ? "That email address doesn't look right." : undefined}
              hint="Shown with a copy button and used for the email fallback."
            />
          </div>
        </Card>
        <Card title="Contact form delivery">
          {endpointSet ? (
            <Notice tone="ok">Formspree is configured for this build. Messages are delivered to the email address on your Formspree account.</Notice>
          ) : (
            <Notice tone="warn">
              Formspree isn&apos;t configured for this build, so the public form opens the visitor&apos;s email app instead. Set <code className="font-mono text-xs">NEXT_PUBLIC_FORMSPREE_ENDPOINT</code> in Vercel → Project → Settings →
              Environment Variables, then redeploy. The README has the steps.
            </Notice>
          )}
        </Card>
      </div>
    </>
  );
}

// ---------------------------------------------------------------------------

export function ResumeEditor({
  content,
  update,
  upload,
  onUpload,
  onClearUpload,
  onDownloadUpload,
}: EditorProps & {
  upload: { name: string; size: number; dataUrl: string } | null;
  onUpload: (f: File) => Promise<string | null>;
  onClearUpload: () => void;
  onDownloadUpload: () => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [err, setErr] = useState("");
  const [showing, setShowing] = useState<"current" | "upload">(upload ? "upload" : "current");
  const [blobUrl, setBlobUrl] = useState("");

  useEffect(() => {
    if (!upload) {
      setBlobUrl("");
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
  const src = showing === "upload" && blobUrl ? blobUrl : content.resume.url;

  return (
    <>
      <PageTitle title="Resume & Files" description="The PDF behind every Download Resume button." />
      <div className="space-y-5">
        <Card title="Download settings">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Resume file path"
              value={content.resume.url}
              onChange={(v) => update((d) => void (d.resume.url = v.trim()))}
              hint="A file in /public (e.g. /Dhanush-resume.pdf) or an https link."
              error={urlError(content.resume.url)}
            />
            <TextField label="Download file name" value={content.resume.downloadName} onChange={(v) => update((d) => void (d.resume.downloadName = v.trim()))} hint="What the file is called on the visitor's computer." />
          </div>
        </Card>

        <Card title="Replace the resume" description="A static site can't overwrite its own files, so replacing the PDF is a two-step job.">
          <ol className="list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-mist">
            <li>Upload the new PDF here to preview it. It is kept in this browser only.</li>
            <li>
              Click <span className="text-ivory">Download for repository</span>. Put the file at <code className="font-mono text-xs text-ivory">public/{fileName}</code>, replacing the old one, then commit and deploy.
            </li>
          </ol>
          <div className="mt-5 flex flex-wrap gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (!f) return;
                setErr("");
                const problem = await onUpload(f);
                if (problem) setErr(problem);
                else setShowing("upload");
              }}
            />
            <Btn variant="primary" onClick={() => fileRef.current?.click()}>
              <Upload className="size-4" /> Upload new PDF
            </Btn>
            {upload ? (
              <>
                <Btn onClick={onDownloadUpload}>Download for repository ({fileName})</Btn>
                <Btn variant="subtle" onClick={onClearUpload}>
                  Discard upload
                </Btn>
              </>
            ) : null}
          </div>
          {err ? <p className="mt-3 text-sm text-danger">{err}</p> : null}
          {upload ? (
            <p className="mt-3 text-xs text-mist-dim">
              Uploaded: {upload.name} · {(upload.size / 1024).toFixed(0)} KB
            </p>
          ) : null}
        </Card>

        <Card
          title="Preview"
          actions={
            upload ? (
              <div className="flex rounded-full border border-line-strong p-0.5 text-sm">
                {(["current", "upload"] as const).map((k) => (
                  <button key={k} type="button" onClick={() => setShowing(k)} className={`rounded-full px-3 py-1 ${showing === k ? "bg-ivory text-night" : "text-mist"}`}>
                    {k === "current" ? "Current" : "Uploaded"}
                  </button>
                ))}
              </div>
            ) : (
              <a href={content.resume.url} target="_blank" rel="noreferrer" className="text-sm text-amber underline underline-offset-4">
                Open in new tab
              </a>
            )
          }
        >
          <iframe key={src} title="Resume preview" src={src} className="h-[70vh] w-full rounded-xl border border-line bg-white" />
        </Card>
      </div>
    </>
  );
}

