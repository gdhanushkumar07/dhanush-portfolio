import rawContent from "@/data/portfolio-content.json";

export const PROJECT_CATEGORIES = ["ML", "GenAI", "Backend", "Web"] as const;
export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

export const COVER_VARIANTS = ["stations", "forecast", "agent", "default"] as const;
export type CoverVariant = (typeof COVER_VARIANTS)[number];

export interface Profile {
  name: string;
  fullName: string;
  eyebrow: string;
  headline: string;
  positioning: string[];
  description: string;
  location: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
}

export interface Stat {
  value: string;
  label: string;
}

export interface About {
  heading: string;
  paragraphs: string[];
  focus: string[];
  stats: Stat[];
}

export interface Education {
  id: string;
  institution: string;
  shortName: string;
  degree: string;
  location: string;
  start: string;
  end: string;
  scoreLabel: string;
  score: string;
}

export interface Project {
  id: string;
  title: string;
  tagline: string;
  categories: ProjectCategory[];
  period: string;
  summary: string;
  description: string;
  tech: string[];
  features: string[];
  implementation: string[];
  results: string[];
  github: string;
  demo: string;
  /** Path under /public, an https URL, or a data: URL uploaded through the admin. */
  image: string;
  cover: CoverVariant;
  featured: boolean;
  published: boolean;
}

export interface SkillCategory {
  id: string;
  name: string;
  description: string;
  items: string[];
}

export interface Achievement {
  id: string;
  title: string;
  organization: string;
  date: string;
  kind: "hackathon" | "certification" | "award" | "other";
  description: string;
  certificateUrl: string;
  link: string;
}

export interface PortfolioContent {
  version: number;
  meta: { siteTitle: string; siteDescription: string; siteUrl: string };
  profile: Profile;
  about: About;
  education: Education[];
  projects: Project[];
  skills: SkillCategory[];
  achievements: Achievement[];
  resume: { url: string; downloadName: string };
  social: { github: string; linkedin: string; leetcode: string; email: string };
  contact: { heading: string; intro: string; availability: string };
}

export const publishedContent = rawContent as PortfolioContent;

export const ACHIEVEMENT_KINDS: Achievement["kind"][] = ["hackathon", "certification", "award", "other"];

// ---------------------------------------------------------------------------
// Validation (hand-rolled to avoid a schema dependency)
// ---------------------------------------------------------------------------

export interface ValidationResult {
  errors: string[];
  warnings: string[];
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const isStr = (v: unknown): v is string => typeof v === "string";
const isStrArr = (v: unknown): v is string[] => Array.isArray(v) && v.every(isStr);

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function isUrlish(v: string) {
  if (!v) return true;
  if (v.startsWith("/")) return true;
  if (v.startsWith("data:")) return true;
  try {
    const u = new URL(v);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

export function validateContent(input: unknown): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!isObj(input)) return { errors: ["Content must be a JSON object."], warnings };
  const c = input as Record<string, any>;

  const requireStr = (obj: any, key: string, path: string, allowEmpty = false) => {
    if (!isObj(obj) || !isStr(obj[key])) errors.push(`${path}.${key} must be text.`);
    else if (!allowEmpty && !obj[key].trim()) errors.push(`${path}.${key} is empty.`);
  };
  const requireStrArr = (obj: any, key: string, path: string) => {
    if (!isObj(obj) || !isStrArr(obj[key])) errors.push(`${path}.${key} must be a list of text.`);
  };
  const checkUrl = (val: unknown, path: string) => {
    if (isStr(val) && !isUrlish(val)) errors.push(`${path} is not a valid URL (use https://… or a /path).`);
  };

  if (typeof c.version !== "number") errors.push("version must be a number.");

  if (!isObj(c.meta)) errors.push("meta section is missing.");
  else {
    requireStr(c.meta, "siteTitle", "meta");
    requireStr(c.meta, "siteDescription", "meta");
    requireStr(c.meta, "siteUrl", "meta", true);
    checkUrl(c.meta.siteUrl, "meta.siteUrl");
  }

  if (!isObj(c.profile)) errors.push("profile section is missing.");
  else {
    for (const k of ["name", "fullName", "eyebrow", "headline", "description", "primaryCtaLabel", "secondaryCtaLabel"]) requireStr(c.profile, k, "profile");
    requireStr(c.profile, "location", "profile", true);
    requireStrArr(c.profile, "positioning", "profile");
  }

  if (!isObj(c.about)) errors.push("about section is missing.");
  else {
    requireStr(c.about, "heading", "about");
    requireStrArr(c.about, "paragraphs", "about");
    requireStrArr(c.about, "focus", "about");
    if (isStrArr(c.about.paragraphs) && c.about.paragraphs.filter((p: string) => p.trim()).length === 0) errors.push("about.paragraphs needs at least one paragraph.");
    if (!Array.isArray(c.about.stats)) errors.push("about.stats must be a list.");
    else c.about.stats.forEach((s: any, i: number) => {
      requireStr(s, "value", `about.stats[${i + 1}]`);
      requireStr(s, "label", `about.stats[${i + 1}]`);
    });
  }

  const checkIds = (list: any[], label: string) => {
    const seen = new Set<string>();
    list.forEach((item, i) => {
      if (!isObj(item) || !isStr(item.id) || !item.id.trim()) errors.push(`${label} #${i + 1} is missing an id.`);
      else if (seen.has(item.id)) errors.push(`${label} id "${item.id}" is used more than once.`);
      else seen.add(item.id);
    });
  };

  if (!Array.isArray(c.education)) errors.push("education must be a list.");
  else {
    checkIds(c.education, "Education");
    c.education.forEach((e: any, i: number) => {
      const p = `education[${i + 1}]`;
      for (const k of ["institution", "degree"]) requireStr(e, k, p);
      for (const k of ["shortName", "location", "start", "end", "scoreLabel", "score"]) requireStr(e, k, p, true);
    });
  }

  if (!Array.isArray(c.projects)) errors.push("projects must be a list.");
  else {
    checkIds(c.projects, "Project");
    c.projects.forEach((p: any, i: number) => {
      const path = `projects[${i + 1}${isObj(p) && isStr(p.title) ? ` "${p.title}"` : ""}]`;
      for (const k of ["title", "tagline", "summary"]) requireStr(p, k, path);
      for (const k of ["period", "description", "github", "demo", "image"]) requireStr(p, k, path, true);
      for (const k of ["tech", "features", "implementation", "results"]) requireStrArr(p, k, path);
      if (!isObj(p)) return;
      if (!Array.isArray(p.categories) || !p.categories.every((x: unknown) => PROJECT_CATEGORIES.includes(x as ProjectCategory)))
        errors.push(`${path}.categories must only contain ${PROJECT_CATEGORIES.join(", ")}.`);
      else if (p.categories.length === 0) warnings.push(`${path} has no category, so it only appears under "All".`);
      if (!(COVER_VARIANTS as readonly string[]).includes(p.cover as string)) errors.push(`${path}.cover must be one of ${COVER_VARIANTS.join(", ")}.`);
      if (typeof p.featured !== "boolean") errors.push(`${path}.featured must be true or false.`);
      if (typeof p.published !== "boolean") errors.push(`${path}.published must be true or false.`);
      checkUrl(p.github, `${path}.github`);
      checkUrl(p.demo, `${path}.demo`);
      checkUrl(p.image, `${path}.image`);
      if (isStr(p.image) && p.image.startsWith("data:"))
        warnings.push(`${path} has an uploaded image embedded in the JSON (${Math.round(p.image.length / 1024)} KB). It works, but a file in /public is lighter.`);
    });
    if (c.projects.filter((p: any) => isObj(p) && p.published).length === 0) errors.push("At least one project must be published.");
  }

  if (!Array.isArray(c.skills)) errors.push("skills must be a list.");
  else {
    checkIds(c.skills, "Skill category");
    c.skills.forEach((s: any, i: number) => {
      const p = `skills[${i + 1}]`;
      requireStr(s, "name", p);
      requireStr(s, "description", p, true);
      requireStrArr(s, "items", p);
      if (isObj(s) && isStrArr(s.items) && s.items.length === 0) warnings.push(`Skill category "${s.name}" has no skills.`);
    });
  }

  if (!Array.isArray(c.achievements)) errors.push("achievements must be a list.");
  else {
    checkIds(c.achievements, "Achievement");
    c.achievements.forEach((a: any, i: number) => {
      const p = `achievements[${i + 1}]`;
      for (const k of ["title", "organization", "date"]) requireStr(a, k, p);
      for (const k of ["description", "certificateUrl", "link"]) requireStr(a, k, p, true);
      if (isObj(a) && !(ACHIEVEMENT_KINDS as string[]).includes(a.kind as string)) errors.push(`${p}.kind must be one of ${ACHIEVEMENT_KINDS.join(", ")}.`);
      if (isObj(a)) {
        checkUrl(a.certificateUrl, `${p}.certificateUrl`);
        checkUrl(a.link, `${p}.link`);
      }
    });
  }

  if (!isObj(c.resume)) errors.push("resume section is missing.");
  else {
    requireStr(c.resume, "url", "resume");
    requireStr(c.resume, "downloadName", "resume");
    checkUrl(c.resume.url, "resume.url");
    if (isStr(c.resume.url) && c.resume.url.startsWith("data:")) errors.push("resume.url cannot be an embedded file. Put the PDF in /public and use its path.");
  }

  if (!isObj(c.social)) errors.push("social section is missing.");
  else {
    for (const k of ["github", "linkedin", "leetcode"]) {
      requireStr(c.social, k, "social", true);
      checkUrl(c.social[k], `social.${k}`);
    }
    requireStr(c.social, "email", "social");
    if (isStr(c.social.email) && c.social.email && !EMAIL_RE.test(c.social.email)) errors.push("social.email is not a valid email address.");
  }

  if (!isObj(c.contact)) errors.push("contact section is missing.");
  else for (const k of ["heading", "intro"]) requireStr(c.contact, k, "contact");

  // Placeholder sniffing so nothing unfinished goes public.
  const text = JSON.stringify(c);
  if (/lorem ipsum|\bTODO\b|\bTBD\b|example\.com/i.test(text)) warnings.push("Content contains placeholder text (lorem ipsum / TODO / TBD / example.com).");

  return { errors, warnings };
}

export function slugify(s: string) {
  return (
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "item"
  );
}

export function uniqueId(base: string, taken: string[]) {
  let id = slugify(base);
  let n = 2;
  while (taken.includes(id)) id = `${slugify(base)}-${n++}`;
  return id;
}
