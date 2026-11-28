"use client";

import type { PortfolioContent } from "./content";

/**
 * Everything here lives in the current browser only. Nothing in this file
 * changes what other visitors see; publishing means replacing
 * data/portfolio-content.json in the repository and redeploying.
 */

const KEYS = {
  draft: "pf.draft.v1",
  checkpoints: "pf.checkpoints.v1",
  resume: "pf.resumeUpload.v1",
  passcode: "pf.passcode.v1",
  session: "pf.session.v1",
} as const;

export interface Draft {
  content: PortfolioContent;
  savedAt: string;
}

export interface Checkpoint {
  id: string;
  label: string;
  savedAt: string;
  content: PortfolioContent;
}

export interface ResumeUpload {
  name: string;
  size: number;
  dataUrl: string;
  savedAt: string;
}

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

/** Returns false when the browser refused the write (usually a full quota). */
function write(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export const loadDraft = () => read<Draft>(KEYS.draft);
export const saveDraft = (content: PortfolioContent): Draft | null => {
  const d = { content, savedAt: new Date().toISOString() };
  return write(KEYS.draft, d) ? d : null;
};
export const clearDraft = () => localStorage.removeItem(KEYS.draft);

const MAX_CHECKPOINTS = 10;
export const loadCheckpoints = () => read<Checkpoint[]>(KEYS.checkpoints) ?? [];
export function addCheckpoint(content: PortfolioContent, label: string): Checkpoint[] | null {
  const list = [{ id: Math.random().toString(36).slice(2, 10), label, savedAt: new Date().toISOString(), content }, ...loadCheckpoints()].slice(0, MAX_CHECKPOINTS);
  return write(KEYS.checkpoints, list) ? list : null;
}
export function deleteCheckpoint(id: string) {
  const list = loadCheckpoints().filter((c) => c.id !== id);
  write(KEYS.checkpoints, list);
  return list;
}

export const loadResumeUpload = () => read<ResumeUpload>(KEYS.resume);
export const saveResumeUpload = (r: ResumeUpload) => write(KEYS.resume, r);
export const clearResumeUpload = () => localStorage.removeItem(KEYS.resume);

// ---------------------------------------------------------------------------
// Passcode gate. A convenience lock only: anything in the browser can be read
// or bypassed by someone with devtools. It stores a salted SHA-256 hash, never
// the passcode itself, and no passcode ships in the source.
// ---------------------------------------------------------------------------

interface PasscodeRecord {
  salt: string;
  hash: string;
}

async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

export const hasPasscode = () => read<PasscodeRecord>(KEYS.passcode) !== null;

export async function setPasscode(passcode: string) {
  const salt = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
  write(KEYS.passcode, { salt, hash: await sha256(salt + passcode) });
}

export async function checkPasscode(passcode: string) {
  const rec = read<PasscodeRecord>(KEYS.passcode);
  if (!rec) return false;
  return (await sha256(rec.salt + passcode)) === rec.hash;
}

/** Forgetting the passcode wipes the lock and every local admin draft. */
export function resetAdmin() {
  Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
  sessionStorage.removeItem(KEYS.session);
}

export const isSessionActive = () => sessionStorage.getItem(KEYS.session) === "1";
export const startSession = () => sessionStorage.setItem(KEYS.session, "1");
export const endSession = () => sessionStorage.removeItem(KEYS.session);

// ---------------------------------------------------------------------------

export function downloadFile(filename: string, data: Blob | string, type = "application/json") {
  const blob = typeof data === "string" ? new Blob([data], { type }) : data;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function dataUrlToBlob(dataUrl: string) {
  return (await fetch(dataUrl)).blob();
}
