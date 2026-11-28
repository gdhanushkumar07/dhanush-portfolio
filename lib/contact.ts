import { EMAIL_RE } from "./content";

export interface ContactFields {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export type ContactErrors = Partial<Record<keyof ContactFields, string>>;

export const LIMITS = { name: 100, email: 200, subject: 150, message: 5000 } as const;

export function validateContact(f: ContactFields): ContactErrors {
  const e: ContactErrors = {};
  const name = f.name.trim();
  const email = f.email.trim();
  const subject = f.subject.trim();
  const message = f.message.trim();
  if (!name) e.name = "Please enter your name.";
  else if (name.length < 2) e.name = "Name looks too short.";
  else if (name.length > LIMITS.name) e.name = `Keep it under ${LIMITS.name} characters.`;
  if (!email) e.email = "Please enter your email address.";
  else if (!EMAIL_RE.test(email) || email.length > LIMITS.email) e.email = "That email address doesn't look right.";
  if (!subject) e.subject = "Please add a subject.";
  else if (subject.length > LIMITS.subject) e.subject = `Keep it under ${LIMITS.subject} characters.`;
  if (!message) e.message = "Please write a message.";
  else if (message.length < 10) e.message = "Message should be at least 10 characters.";
  else if (message.length > LIMITS.message) e.message = `Keep it under ${LIMITS.message} characters.`;
  return e;
}

/**
 * NEXT_PUBLIC_FORMSPREE_ENDPOINT is inlined at build time. A Formspree form
 * endpoint is public by design (it is the form's action URL), so it is not a
 * secret. Returns null when it's missing or malformed.
 */
export function getFormspreeEndpoint(): string | null {
  const raw = (process.env.NEXT_PUBLIC_FORMSPREE_ENDPOINT ?? "").trim();
  if (!raw) return null;
  // Allow the bare form id ("xyzabcd") as a convenience.
  if (/^[a-z0-9]{6,12}$/i.test(raw)) return `https://formspree.io/f/${raw}`;
  try {
    const u = new URL(raw);
    if (u.protocol !== "https:") return null;
    return u.toString();
  } catch {
    return null;
  }
}

export type SubmitResult = { ok: true } | { ok: false; message: string };

export async function submitToFormspree(endpoint: string, f: ContactFields, honeypot: string, signal?: AbortSignal): Promise<SubmitResult> {
  let res: Response;
  try {
    res = await fetch(endpoint, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({
        name: f.name.trim(),
        email: f.email.trim(),
        _replyto: f.email.trim(),
        subject: f.subject.trim(),
        _subject: `Portfolio: ${f.subject.trim()}`,
        message: f.message.trim(),
        _gotcha: honeypot,
      }),
      signal,
    });
  } catch (err) {
    if ((err as Error)?.name === "AbortError") return { ok: false, message: "The request took too long. Please try again." };
    return { ok: false, message: "Couldn't reach the mail service. Check your connection and try again." };
  }

  if (res.ok) {
    // Formspree answers {ok: true} on success; treat anything else as a failure.
    const body = await res.json().catch(() => null);
    if (body && body.ok === false) return { ok: false, message: "The mail service didn't accept the message. Please try again." };
    return { ok: true };
  }

  const body = await res.json().catch(() => null);
  const detail: string | undefined = body?.errors?.map((e: { message?: string }) => e.message).filter(Boolean).join(" ") || body?.error;
  if (res.status === 429) return { ok: false, message: "Too many messages were sent recently. Please wait a minute and try again." };
  if (res.status === 404) return { ok: false, message: "The contact form isn't set up correctly (form not found)." };
  return { ok: false, message: detail ? `The message couldn't be sent: ${detail}` : `The message couldn't be sent (error ${res.status}). Please try again.` };
}

export function buildMailto(to: string, f: Partial<ContactFields>) {
  const params = new URLSearchParams();
  if (f.subject?.trim()) params.set("subject", f.subject.trim());
  const body = [f.message?.trim(), f.name?.trim() ? `\n— ${f.name.trim()}${f.email?.trim() ? ` (${f.email.trim()})` : ""}` : ""].filter(Boolean).join("\n");
  if (body) params.set("body", body);
  const qs = params.toString().replace(/\+/g, "%20");
  return `mailto:${to}${qs ? `?${qs}` : ""}`;
}
