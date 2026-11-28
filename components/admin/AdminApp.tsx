"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  Award,
  BookmarkPlus,
  Check,
  CircleAlert,
  ExternalLink,
  FileDown,
  FileText,
  FileUp,
  FolderKanban,
  GraduationCap,
  History,
  LayoutDashboard,
  Link2,
  Lock,
  LogOut,
  Mail,
  Menu,
  RotateCcw,
  Rocket,
  Sparkles,
  Trash2,
  User,
  UserRound,
} from "lucide-react";
import { validateContent, type PortfolioContent } from "@/lib/content";
import * as store from "@/lib/storage";
import { BrandMark } from "@/components/site/primitives";
import { Landscape, NightSky } from "@/components/site/Scene";
import { Btn, Card, Notice, PageTitle, TextField } from "./fields";
import { AboutEditor, AchievementsEditor, ContactEditor, EducationEditor, ProfileEditor, ProjectsEditor, ResumeEditor, SkillsEditor, SocialEditor } from "./editors";

const SECTIONS = [
  { id: "overview", label: "Overview", Icon: LayoutDashboard, group: "Workspace" },
  { id: "profile", label: "Hero & Profile", Icon: User, group: "Profile" },
  { id: "about", label: "About", Icon: UserRound, group: "Profile" },
  { id: "education", label: "Education", Icon: GraduationCap, group: "Profile" },
  { id: "projects", label: "Projects", Icon: FolderKanban, group: "Content" },
  { id: "skills", label: "Skills", Icon: Sparkles, group: "Content" },
  { id: "achievements", label: "Achievements", Icon: Award, group: "Content" },
  { id: "resume", label: "Resume & Files", Icon: FileText, group: "Assets" },
  { id: "social", label: "Social Links", Icon: Link2, group: "Settings" },
  { id: "contact", label: "Contact Information", Icon: Mail, group: "Settings" },
  { id: "transfer", label: "Import / Export", Icon: FileUp, group: "Settings" },
] as const;
const GROUPS = ["Workspace", "Profile", "Content", "Assets", "Settings"] as const;
type SectionId = (typeof SECTIONS)[number]["id"];

function greeting() {
  const h = new Date().getHours();
  return h < 5 ? "Good night" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const fmt = (iso: string) => new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
const toJson = (c: PortfolioContent) => JSON.stringify(c, null, 2) + "\n";

// ---------------------------------------------------------------------------
// Gate
// ---------------------------------------------------------------------------

function Gate({ onUnlock }: { onUnlock: () => void }) {
  const [mode, setMode] = useState<"login" | "setup">(store.hasPasscode() ? "login" : "setup");
  const [pass, setPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [fails, setFails] = useState(0);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setErr("");
    if (mode === "setup") {
      if (pass.length < 6) return setErr("Use at least 6 characters.");
      if (pass !== confirmPass) return setErr("The two passcodes don't match.");
      setBusy(true);
      await store.setPasscode(pass);
      store.startSession();
      onUnlock();
      return;
    }
    setBusy(true);
    // Small delay that grows with failures, to slow down casual guessing.
    await new Promise((r) => setTimeout(r, Math.min(4000, 300 * 2 ** fails)));
    if (await store.checkPasscode(pass)) {
      store.startSession();
      onUnlock();
    } else {
      setFails((f) => f + 1);
      setErr("That passcode isn't right.");
      setBusy(false);
    }
  };

  const reset = () => {
    if (!confirm("Forget the passcode? This also deletes every local draft, checkpoint and uploaded resume in this browser. The published site is not affected.")) return;
    store.resetAdmin();
    setMode("setup");
    setPass("");
    setErr("");
  };

  return (
    <main className="relative isolate grid min-h-[100svh] place-items-center overflow-hidden px-5 pb-48 pt-16">
      <NightSky seed="gate" />
      <Landscape className="h-[clamp(180px,28vh,300px)]" />
      <div className="relative z-10 w-full max-w-md">
        <p className="mono flex items-center gap-3 text-amber">
          <BrandMark className="size-8" /> Admin · Command centre
        </p>
        <h1 className="display mt-4 text-5xl text-ivory">{mode === "setup" ? "Set a passcode" : "Welcome back"}</h1>
        <p className="mt-3 text-sm leading-relaxed text-mist">
          {mode === "setup" ? "Choose a passcode for this browser. It is stored as a salted hash, never as the passcode itself." : "Enter your passcode to edit your portfolio content."}
        </p>
        <form onSubmit={submit} className="mt-8 space-y-4 border border-line-strong bg-night-2/85 p-6 backdrop-blur-md">
          <TextField label="Passcode" type="password" value={pass} onChange={setPass} />
          {mode === "setup" ? <TextField label="Confirm passcode" type="password" value={confirmPass} onChange={setConfirmPass} /> : null}
          {err ? (
            <p role="alert" className="text-sm text-danger">
              {err}
            </p>
          ) : null}
          <Btn type="submit" variant="primary" className="w-full py-2.5" disabled={busy || !pass}>
            <Lock className="size-4" /> {busy ? "Checking…" : mode === "setup" ? "Save and continue" : "Unlock"}
          </Btn>
          {mode === "login" ? (
            <button type="button" onClick={reset} className="block w-full text-center text-xs text-mist-dim underline underline-offset-4 hover:text-mist">
              Forgot passcode? Reset this browser
            </button>
          ) : null}
        </form>
        <p className="mt-6 text-xs leading-relaxed text-mist-dim">
          This is a convenience lock for a static site, not real security: the code and content are public, and someone with browser devtools can get past it. That&apos;s fine here,
          because editing in this browser never changes the live site. Going live means committing the exported content file to the repository.
        </p>
      </div>
    </main>
  );
}

// ---------------------------------------------------------------------------
// Overview
// ---------------------------------------------------------------------------

function ChangePasscode() {
  const [cur, setCur] = useState("");
  const [next, setNext] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!(await store.checkPasscode(cur))) return setMsg({ ok: false, text: "Current passcode is wrong." });
    if (next.length < 6) return setMsg({ ok: false, text: "New passcode needs at least 6 characters." });
    await store.setPasscode(next);
    setCur("");
    setNext("");
    setMsg({ ok: true, text: "Passcode changed." });
  };
  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField label="Current passcode" type="password" value={cur} onChange={setCur} />
        <TextField label="New passcode" type="password" value={next} onChange={setNext} />
      </div>
      <div className="flex items-center gap-3">
        <Btn type="submit" disabled={!cur || !next}>
          Change passcode
        </Btn>
        {msg ? <span className={`text-sm ${msg.ok ? "text-ok" : "text-danger"}`}>{msg.text}</span> : null}
      </div>
    </form>
  );
}

function Overview({
  content,
  published,
  draftSavedAt,
  checkpoints,
  onCheckpoint,
  onRestore,
  onDeleteCheckpoint,
  onReset,
  go,
}: {
  content: PortfolioContent;
  published: PortfolioContent;
  draftSavedAt: string | null;
  checkpoints: store.Checkpoint[];
  onCheckpoint: () => void;
  onRestore: (c: store.Checkpoint) => void;
  onDeleteCheckpoint: (id: string) => void;
  onReset: () => void;
  go: (s: SectionId) => void;
}) {
  const changed = !same(content, published);
  const { errors, warnings } = useMemo(() => validateContent(content), [content]);
  const stats = [
    { label: "Published projects", value: content.projects.filter((p) => p.published).length, of: content.projects.length },
    { label: "Skill categories", value: content.skills.length, of: null },
    { label: "Skills", value: content.skills.reduce((n, s) => n + s.items.length, 0), of: null },
    { label: "Achievements", value: content.achievements.length, of: null },
  ];
  const changedSections = changed ? (Object.keys(content) as (keyof PortfolioContent)[]).filter((k) => !same(content[k], published[k])) : [];

  return (
    <>
      <PageTitle kicker="Workspace" title={greeting()} description="Edits save automatically to this browser. Visitors only see changes after the exported content file is committed to the repository and deployed." />
      <div className="space-y-10">
        <Card title="Draft status">
          <div className="space-y-3 text-sm">
            <p className="flex items-center gap-2">
              {changed ? <CircleAlert className="size-4 text-amber" /> : <Check className="size-4 text-ok" />}
              {changed ? <span className="text-ivory">Your draft differs from the published content.</span> : <span className="text-ivory">Draft matches the published content.</span>}
            </p>
            {changedSections.length ? <p className="text-mist">Changed: {changedSections.join(", ")}</p> : null}
            <p className="text-mist">{draftSavedAt ? `Last saved to this browser ${fmt(draftSavedAt)}.` : "Nothing saved locally yet."}</p>
            <p className={errors.length ? "text-danger" : "text-mist"}>
              {errors.length ? `${errors.length} validation ${errors.length === 1 ? "error" : "errors"} to fix before publishing.` : "No validation errors."}
              {warnings.length ? ` ${warnings.length} ${warnings.length === 1 ? "warning" : "warnings"}.` : ""}
            </p>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link href="/?preview=draft" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-line-strong px-3.5 py-2 text-sm text-ivory hover:border-amber/60 hover:text-amber-bright">
              <ExternalLink className="size-4" /> Preview draft
            </Link>
            <Btn variant="primary" onClick={() => go("transfer")}>
              <Rocket className="size-4" /> Export changes
            </Btn>
            {changed ? (
              <Btn variant="subtle" onClick={onReset}>
                <RotateCcw className="size-4" /> Discard draft
              </Btn>
            ) : null}
          </div>
        </Card>

        <Card title="Content">
          <dl className="grid grid-cols-2 gap-3">
            {stats.map((s) => (
              <div key={s.label} className="rounded-xl border border-line p-4">
                <dt className="text-xs text-mist">{s.label}</dt>
                <dd className="display mt-1 text-4xl text-ivory">
                  {s.value}
                  {s.of !== null ? <span className="text-lg text-mist-dim"> / {s.of}</span> : null}
                </dd>
              </div>
            ))}
          </dl>
        </Card>

        <Card
          title="Checkpoints"
          description="Snapshots of your draft you can return to. The last 10 are kept in this browser."
          actions={
            <Btn onClick={onCheckpoint}>
              <BookmarkPlus className="size-4" /> Save checkpoint
            </Btn>
          }
        >
          {checkpoints.length ? (
            <ul className="divide-y divide-line">
              {checkpoints.map((c) => (
                <li key={c.id} className="flex items-center gap-2 py-2.5">
                  <History className="size-4 shrink-0 text-mist" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm text-ivory">{c.label}</span>
                    <span className="block text-xs text-mist-dim">{fmt(c.savedAt)}</span>
                  </span>
                  <Btn variant="ghost" className="py-1.5" onClick={() => onRestore(c)}>
                    Restore
                  </Btn>
                  <button type="button" aria-label={`Delete checkpoint ${c.label}`} className="grid size-8 place-items-center rounded-full text-mist hover:text-danger" onClick={() => onDeleteCheckpoint(c.id)}>
                    <Trash2 className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-mist">No checkpoints yet. One is created automatically before every import, restore or discard.</p>
          )}
        </Card>

        <Card title="How publishing works">
          <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-mist">
            <li>Edit any section. Changes autosave to this browser only.</li>
            <li>
              Use <span className="text-ivory">Preview draft</span> to see the full site with your edits, in this browser only.
            </li>
            <li>
              In <span className="text-ivory">Import / Export → Export changes</span>, validate and download <code className="font-mono text-xs text-ivory">portfolio-content.json</code>.
            </li>
            <li>
              Replace <code className="font-mono text-xs text-ivory">data/portfolio-content.json</code> in the repository with it, commit and push.
            </li>
            <li>Vercel rebuilds, and every visitor gets the new content.</li>
          </ol>
        </Card>

        <Card title="Admin lock" description="Change the passcode for this browser.">
          <ChangePasscode />
        </Card>
      </div>
    </>
  );
}

// ---------------------------------------------------------------------------
// Import / Export / Publish
// ---------------------------------------------------------------------------

function Transfer({
  content,
  resumeUpload,
  onImport,
  onDownloadResume,
}: {
  content: PortfolioContent;
  resumeUpload: store.ResumeUpload | null;
  onImport: (c: PortfolioContent) => void;
  onDownloadResume: () => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [importState, setImportState] = useState<{ name: string; content?: PortfolioContent; errors: string[]; warnings: string[] } | null>(null);
  const [publishCheck, setPublishCheck] = useState<{ errors: string[]; warnings: string[]; at: number } | null>(null);

  const readImport = async (f?: File) => {
    if (!f) return;
    let parsed: unknown;
    try {
      parsed = JSON.parse(await f.text());
    } catch {
      setImportState({ name: f.name, errors: ["This file isn't valid JSON."], warnings: [] });
      return;
    }
    const v = validateContent(parsed);
    setImportState({ name: f.name, content: v.errors.length ? undefined : (parsed as PortfolioContent), ...v });
  };

  const publish = () => {
    const v = validateContent(content);
    setPublishCheck({ ...v, at: Date.now() });
    if (!v.errors.length) {
      store.downloadFile("portfolio-content.json", toJson(content));
    }
  };

  const resumePath = content.resume.url.startsWith("/") ? `public${content.resume.url}` : null;

  return (
    <>
      <PageTitle kicker="Settings · Content file" title="Import / Export" description="Your content travels as one JSON file. This is how drafts move between browsers and how changes go live." />
      <div className="space-y-10">
        <Card title="Export changes" description="Validates everything, then downloads the updated content file to commit.">
          <Notice tone="info">
            Exporting does <strong className="font-medium text-ivory">not</strong> change the live site by itself. There is no server to write to. The live site changes when the downloaded
            file replaces <code className="font-mono text-xs text-ivory">data/portfolio-content.json</code> in the repository and Vercel redeploys.
          </Notice>
          <div className="mt-5 flex flex-wrap gap-2">
            <Btn variant="primary" onClick={publish}>
              <Rocket className="size-4" /> Download updated content
            </Btn>
          </div>

          {publishCheck ? (
            <div className="mt-5 space-y-3" role="status">
              {publishCheck.errors.length ? (
                <Notice tone="error">
                  <p className="font-medium">Fix {publishCheck.errors.length === 1 ? "this" : `these ${publishCheck.errors.length} problems`} first. Nothing was downloaded.</p>
                  <ul className="mt-2 list-disc space-y-1 pl-5">
                    {publishCheck.errors.map((e) => (
                      <li key={e}>{e}</li>
                    ))}
                  </ul>
                </Notice>
              ) : (
                <Notice tone="ok">
                  <p className="font-medium">Content is valid. portfolio-content.json has been downloaded.</p>
                  <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-ivory-dim">
                    <li>
                      Move it to <code className="font-mono text-xs text-ivory">data/portfolio-content.json</code> in your repository, replacing the old file.
                    </li>
                    {resumeUpload ? (
                      <li>
                        You uploaded a new resume.{" "}
                        <button type="button" className="underline underline-offset-4" onClick={onDownloadResume}>
                          Download it
                        </button>{" "}
                        and put it at <code className="font-mono text-xs text-ivory">{resumePath ?? "the path in Resume & Files"}</code>.
                      </li>
                    ) : null}
                    <li>
                      Commit and push: <code className="font-mono text-xs text-ivory">git add data public &amp;&amp; git commit -m &quot;Update portfolio content&quot; &amp;&amp; git push</code>
                    </li>
                    <li>Vercel builds the new version, and every visitor gets the changes once it&apos;s deployed.</li>
                  </ol>
                </Notice>
              )}
              {publishCheck.warnings.length ? (
                <Notice tone="warn">
                  <p className="font-medium">Warnings (won&apos;t block publishing)</p>
                  <ul className="mt-2 list-disc space-y-1 pl-5">
                    {publishCheck.warnings.map((w) => (
                      <li key={w}>{w}</li>
                    ))}
                  </ul>
                </Notice>
              ) : null}
            </div>
          ) : null}
        </Card>

        <div className="space-y-10">
          <Card title="Export draft" description="Download the current draft as-is, even if it isn't finished. Good for backups or moving to another browser.">
            <Btn onClick={() => store.downloadFile(`portfolio-content-draft-${new Date().toISOString().slice(0, 10)}.json`, toJson(content))}>
              <FileDown className="size-4" /> Export content
            </Btn>
          </Card>

          <Card title="Import content" description="Load a previously exported file. It replaces your draft; a checkpoint is saved first.">
            <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => readImport(e.target.files?.[0]).finally(() => (e.target.value = ""))} />
            <Btn onClick={() => fileRef.current?.click()}>
              <FileUp className="size-4" /> Choose JSON file
            </Btn>
            {importState ? (
              <div className="mt-4 space-y-3">
                {importState.errors.length ? (
                  <Notice tone="error">
                    <p className="font-medium">{importState.name} can&apos;t be imported:</p>
                    <ul className="mt-2 list-disc space-y-1 pl-5">
                      {importState.errors.slice(0, 12).map((e) => (
                        <li key={e}>{e}</li>
                      ))}
                      {importState.errors.length > 12 ? <li>…and {importState.errors.length - 12} more</li> : null}
                    </ul>
                  </Notice>
                ) : (
                  <Notice tone="ok">
                    <p>
                      <span className="font-medium">{importState.name}</span> is valid
                      {importState.warnings.length ? ` (${importState.warnings.length} warnings)` : ""}.
                    </p>
                    <div className="mt-3 flex gap-2">
                      <Btn
                        variant="primary"
                        onClick={() => {
                          if (importState.content) onImport(importState.content);
                          setImportState(null);
                        }}
                      >
                        Replace draft with this file
                      </Btn>
                      <Btn variant="subtle" onClick={() => setImportState(null)}>
                        Cancel
                      </Btn>
                    </div>
                  </Notice>
                )}
              </div>
            ) : null}
          </Card>
        </div>
      </div>
    </>
  );
}

// ---------------------------------------------------------------------------
// App
// ---------------------------------------------------------------------------

const MAX_RESUME = 2.5 * 1024 * 1024;

export function AdminApp({ published }: { published: PortfolioContent }) {
  const [ready, setReady] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [content, setContent] = useState<PortfolioContent>(published);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [saveError, setSaveError] = useState(false);
  const [section, setSection] = useState<SectionId>("overview");
  const [checkpoints, setCheckpoints] = useState<store.Checkpoint[]>([]);
  const [resumeUpload, setResumeUpload] = useState<store.ResumeUpload | null>(null);
  const [toast, setToast] = useState("");
  const [projectDirty, setProjectDirty] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    setUnlocked(store.isSessionActive() && store.hasPasscode());
    const d = store.loadDraft();
    if (d && !validateContent(d.content).errors.length) {
      setContent(d.content);
      setSavedAt(d.savedAt);
    }
    setCheckpoints(store.loadCheckpoints());
    setResumeUpload(store.loadResumeUpload());
    const hash = window.location.hash.slice(1) as SectionId;
    if (SECTIONS.some((s) => s.id === hash)) setSection(hash);
    setReady(true);
  }, []);

  // Autosave (debounced). Skip the first run so opening the admin doesn't create a draft.
  useEffect(() => {
    if (!ready) return;
    if (!loaded.current) {
      loaded.current = true;
      return;
    }
    const t = setTimeout(() => {
      const d = store.saveDraft(content);
      setSaveError(!d);
      if (d) setSavedAt(d.savedAt);
    }, 400);
    return () => clearTimeout(t);
  }, [content, ready]);

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2600);
  };

  const update = useCallback((recipe: (d: PortfolioContent) => void) => {
    setContent((prev) => {
      const next = structuredClone(prev);
      recipe(next);
      return next;
    });
  }, []);

  const checkpoint = (label: string, c = content) => {
    const list = store.addCheckpoint(c, label);
    if (list) setCheckpoints(list);
    return Boolean(list);
  };

  const go = (s: SectionId) => {
    if (projectDirty && s !== section && !confirm("You have unsaved changes to a project. Leave without saving them?")) return;
    setProjectDirty(false);
    setSection(s);
    history.replaceState(null, "", `#${s}`);
    window.scrollTo({ top: 0 });
  };

  if (!ready) return <div className="min-h-[100svh]" />;
  if (!unlocked) return <Gate onUnlock={() => setUnlocked(true)} />;

  const changed = !same(content, published);

  const onUploadResume = async (f: File, onProgress: (pct: number) => void = () => {}) => {
    if (f.type !== "application/pdf" && !f.name.toLowerCase().endsWith(".pdf")) return "Choose a PDF file.";
    if (f.size > MAX_RESUME) return "That PDF is over 2.5 MB, which is too big to keep in the browser. Compress it, or copy it into /public directly.";
    const dataUrl = await new Promise<string>((res, rej) => {
      const r = new FileReader();
      r.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
      r.onload = () => res(String(r.result));
      r.onerror = rej;
      r.readAsDataURL(f);
    });
    const up = { name: f.name, size: f.size, dataUrl, savedAt: new Date().toISOString() };
    if (!store.saveResumeUpload(up)) return "The browser ran out of storage space for this PDF.";
    setResumeUpload(up);
    return null;
  };
  const downloadResume = async () => {
    if (!resumeUpload) return;
    const name = content.resume.url.split("/").pop() || "resume.pdf";
    store.downloadFile(name, await store.dataUrlToBlob(resumeUpload.dataUrl));
  };

  const props = { content, update };
  const body = (() => {
    switch (section) {
      case "overview":
        return (
          <Overview
            content={content}
            published={published}
            draftSavedAt={savedAt}
            checkpoints={checkpoints}
            go={go}
            onCheckpoint={() => (checkpoint(`Manual checkpoint`) ? flash("Checkpoint saved") : flash("Couldn't save: browser storage is full"))}
            onRestore={(c) => {
              if (!confirm(`Restore "${c.label}" from ${fmt(c.savedAt)}? Your current draft is saved as a checkpoint first.`)) return;
              checkpoint("Before restoring a checkpoint");
              setContent(c.content);
              flash("Checkpoint restored");
            }}
            onDeleteCheckpoint={(id) => setCheckpoints(store.deleteCheckpoint(id))}
            onReset={() => {
              if (!confirm("Discard your draft and go back to the published content? A checkpoint of the draft is saved first.")) return;
              checkpoint("Before discarding draft");
              setContent(published);
              store.clearDraft();
              setSavedAt(null);
              flash("Draft discarded");
            }}
          />
        );
      case "profile":
        return <ProfileEditor {...props} />;
      case "about":
        return <AboutEditor {...props} />;
      case "projects":
        return <ProjectsEditor {...props} onDirtyChange={setProjectDirty} />;
      case "skills":
        return <SkillsEditor {...props} />;
      case "achievements":
        return <AchievementsEditor {...props} />;
      case "education":
        return <EducationEditor {...props} />;
      case "resume":
        return (
          <ResumeEditor
            {...props}
            upload={resumeUpload}
            onUpload={onUploadResume}
            onClearUpload={() => {
              store.clearResumeUpload();
              setResumeUpload(null);
            }}
            onDownloadUpload={downloadResume}
          />
        );
      case "social":
        return <SocialEditor {...props} />;
      case "contact":
        return <ContactEditor {...props} />;
      case "transfer":
        return (
          <Transfer
            content={content}
            resumeUpload={resumeUpload}
            onDownloadResume={downloadResume}
            onImport={(c) => {
              checkpoint("Before import");
              setContent(c);
              flash("Content imported");
            }}
          />
        );
    }
  })();

  const logout = () => {
    store.endSession();
    setUnlocked(false);
  };

  const current = SECTIONS.find((x) => x.id === section)!;
  const nav = (
    <nav aria-label="Admin sections" className="flex-1 overflow-y-auto px-3 pb-4">
      {GROUPS.map((g) => (
        <div key={g} className="mt-5 first:mt-1">
          <p className="mono px-3 pb-2 text-[0.6rem] text-mist-dim">{g}</p>
          <ul>
            {SECTIONS.filter((x) => x.group === g).map(({ id, label, Icon }) => {
              const on = section === id;
              return (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => {
                      go(id);
                      setNavOpen(false);
                    }}
                    aria-current={on ? "page" : undefined}
                    className={`relative flex h-9 w-full items-center gap-3 rounded-md px-3 text-left text-[0.85rem] transition-colors duration-200 ${on ? "bg-ivory/[0.05] text-ivory" : "text-mist hover:bg-ivory/[0.03] hover:text-ivory"}`}
                  >
                    <span aria-hidden className={`absolute left-0 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-full bg-amber transition-opacity duration-300 ${on ? "opacity-100" : "opacity-0"}`} />
                    <Icon className={`size-4 shrink-0 ${on ? "text-amber" : ""}`} strokeWidth={1.6} />
                    <span className="whitespace-nowrap">{label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-[100svh] bg-night lg:grid lg:grid-cols-[16.5rem_1fr]">
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-[16.5rem] flex-col border-r border-hair bg-night-2 transition-transform duration-300 ease-[var(--ease-out-soft)] lg:sticky lg:top-0 lg:h-[100svh] lg:translate-x-0 ${navOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center gap-3 px-5 pb-4 pt-6">
          <BrandMark className="size-9" />
          <div className="min-w-0">
            <Link href="/" className="block truncate text-sm text-ivory hover:text-amber-bright">
              {published.profile.name}
            </Link>
            <p className="mono mt-0.5 text-[0.6rem] text-amber">Admin · Command centre</p>
          </div>
        </div>
        <div className="mx-5 h-px bg-hair" />
        {nav}
        <div className="border-t border-hair p-3">
          <button type="button" onClick={logout} className="flex h-9 w-full items-center gap-3 rounded-md px-3 text-left text-[0.85rem] text-mist transition-colors hover:bg-ivory/[0.03] hover:text-ivory">
            <LogOut className="size-4" strokeWidth={1.6} /> Logout
          </button>
          <p className="px-3 pt-2 text-[0.7rem] leading-relaxed text-mist-dim">Drafts live in this browser only.</p>
        </div>
      </aside>
      {navOpen ? <button type="button" aria-label="Close menu" className="fixed inset-0 z-40 bg-[#040a17]/70 backdrop-blur-sm lg:hidden" onClick={() => setNavOpen(false)} /> : null}

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-hair bg-night/85 px-5 backdrop-blur sm:px-10">
          <div className="flex min-w-0 items-center gap-3">
            <button type="button" className="grid size-9 place-items-center rounded-full border border-hair text-ivory lg:hidden" aria-label="Open menu" aria-expanded={navOpen} onClick={() => setNavOpen(true)}>
              <Menu className="size-4" />
            </button>
            <p className="mono hidden truncate text-mist-dim sm:block">
              {current.group} <span className="px-1.5 text-mist-dim/60">/</span> <span className="text-ivory">{current.label}</span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <p className="hidden items-center gap-2 text-xs text-mist md:flex" role="status" aria-live="polite">
              <span className={`size-1.5 rounded-full ${saveError ? "bg-danger" : changed ? "bg-amber" : "bg-ok"}`} />
              {saveError ? "Couldn't save: storage full. Export now." : changed ? `Unpublished draft${savedAt ? ` · saved ${fmt(savedAt)}` : ""}` : "Matches published content"}
            </p>
            <Link href="/?preview=draft" target="_blank" rel="noreferrer" className="inline-flex h-8 items-center gap-1.5 rounded-full border border-ivory/12 px-3 text-xs text-ivory transition-colors hover:border-amber/50 hover:text-amber-bright">
              <ExternalLink className="size-3.5" /> Preview
            </Link>
            <button type="button" onClick={() => go("transfer")} className="inline-flex h-8 items-center gap-1.5 rounded-full bg-amber px-3 text-xs font-medium text-night transition-colors hover:bg-amber-bright">
              <FileDown className="size-3.5" /> Export changes
            </button>
          </div>
        </header>
        <main key={section} className="mx-auto max-w-[68rem] px-5 py-12 animate-[rise_.45s_var(--ease-out-soft)] sm:px-10">
          {body}
        </main>
      </div>

      {toast ? (
        <div role="status" className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 border border-line-strong bg-surface px-4 py-3 text-sm text-ivory shadow-2xl shadow-black/50 animate-[toast-in_.35s_var(--ease-out-soft)]">
          <Check className="size-4 text-amber" /> {toast}
        </div>
      ) : null}
    </div>
  );
}
