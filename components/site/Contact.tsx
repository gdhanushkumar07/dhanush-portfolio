"use client";

import { useRef, useState, type FormEvent } from "react";
import { AlertCircle, Check, Copy, Loader2, Mail, Send } from "lucide-react";
import type { PortfolioContent } from "@/lib/content";
import { LIMITS, buildMailto, getFormspreeEndpoint, submitToFormspree, validateContact, type ContactErrors, type ContactFields } from "@/lib/contact";


const EMPTY: ContactFields = { name: "", email: "", subject: "", message: "" };
type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent" } | { kind: "error"; message: string };

export function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setState("copied");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2200);
  };
  return (
    <div className="group flex items-center gap-3 border-y border-line-strong py-3">
      <span className="mono shrink-0 text-mist-dim">Email</span>
      <a href={`mailto:${email}`} className="min-w-0 flex-1 truncate py-1 text-[1.02rem] text-ivory transition-colors hover:text-amber-bright">
        {email}
      </a>
      <button
        type="button"
        onClick={copy}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-ivory/15 px-3 py-1.5 text-xs text-ivory transition-[border-color,color,transform] duration-300 hover:border-amber/60 hover:text-amber-bright active:scale-95"
      >
        {state === "copied" ? <Check className="size-3.5 text-ok" /> : <Copy className="size-3.5" />}
        {state === "copied" ? "Copied" : state === "failed" ? "Copy failed" : "Copy"}
      </button>
      <span className="sr-only" aria-live="polite">
        {state === "copied" ? "Email address copied to clipboard" : state === "failed" ? "Couldn't copy. Select the address to copy it manually." : ""}
      </span>
    </div>
  );
}

function Field({
  id,
  label,
  error,
  children,
  hint,
  n,
}: {
  id: string;
  n: string;
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="flex items-baseline gap-2 text-sm text-ivory-dim">
          <span aria-hidden className="mono text-mist-dim">{n}</span>
          {label}
        </label>
        {hint ? <span className="mono tabular-nums text-mist-dim">{hint}</span> : null}
      </div>
      <div className="mt-2">{children}</div>
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 flex items-center gap-1.5 text-sm text-danger">
          <AlertCircle className="size-3.5" /> {error}
        </p>
      ) : null}
    </div>
  );
}

/** The working contact form (Formspree, with an email-app fallback). */
export function ContactForm({ content }: { content: PortfolioContent }) {
  const { social } = content;
  const endpoint = getFormspreeEndpoint();
  const [fields, setFields] = useState<ContactFields>(EMPTY);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [touched, setTouched] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const honeypot = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const inFlight = useRef(false);

  const set = (k: keyof ContactFields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const next = { ...fields, [k]: e.target.value };
    setFields(next);
    if (touched) setErrors(validateContact(next));
    if (status.kind === "error" || status.kind === "sent") setStatus({ kind: "idle" });
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (inFlight.current) return;
    setTouched(true);
    const v = validateContact(fields);
    setErrors(v);
    if (Object.keys(v).length) {
      const first = (["name", "email", "subject", "message"] as const).find((k) => v[k]);
      formRef.current?.querySelector<HTMLElement>(`#contact-${first}`)?.focus();
      return;
    }

    if (!endpoint) {
      // No form service configured: hand off to the visitor's email app instead.
      window.location.href = buildMailto(social.email, fields);
      return;
    }

    inFlight.current = true;
    setStatus({ kind: "sending" });
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 20000);
    const res = await submitToFormspree(endpoint, fields, honeypot.current?.value ?? "", ctrl.signal);
    clearTimeout(timer);
    inFlight.current = false;
    if (res.ok) {
      setStatus({ kind: "sent" });
      setFields(EMPTY);
      setErrors({});
      setTouched(false);
    } else setStatus({ kind: "error", message: res.message });
  };

  const sending = status.kind === "sending";
  const aria = (k: keyof ContactFields) => ({
    id: `contact-${k}`,
    name: k,
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `contact-${k}-error` : undefined,
    disabled: sending,
  });

  return (
          <form ref={formRef} noValidate onSubmit={onSubmit} className="relative" aria-describedby="contact-status">
            <p className="mono flex items-center justify-between text-mist-dim">
              <span>Transmission form</span>
              <span className="flex items-center gap-1.5">
                <span className={`size-1.5 rounded-full ${endpoint ? "bg-ok" : "bg-amber"}`} />
                {endpoint ? "Channel open" : "Via email app"}
              </span>
            </p>
            <h3 className="display mt-5 text-[2.3rem] leading-none text-ivory">Send a message</h3>
            <p className="mt-3 text-sm text-mist">
              {endpoint ? "It goes straight to my inbox." : "This opens your email app with the message filled in."}
            </p>

            {!endpoint && process.env.NODE_ENV !== "production" ? (
              <p role="note" className="mt-5 rounded-xl border border-amber/40 bg-amber/10 p-3 text-sm leading-relaxed text-amber-bright">
                <strong className="font-medium">Dev note:</strong> Formspree isn&apos;t configured, so this form falls back to an email link. Set <code className="font-mono text-xs">NEXT_PUBLIC_FORMSPREE_ENDPOINT</code> in{" "}
                <code className="font-mono text-xs">.env.local</code> (see README). This note only shows in development.
              </p>
            ) : null}

            <div className="mt-7 grid gap-5 sm:grid-cols-2">
              <Field id="contact-name" n="01" label="Name" error={errors.name}>
                <input {...aria("name")} className="field" autoComplete="name" maxLength={LIMITS.name} value={fields.name} onChange={set("name")} required />
              </Field>
              <Field id="contact-email" n="02" label="Email" error={errors.email}>
                <input {...aria("email")} type="email" inputMode="email" className="field" autoComplete="email" maxLength={LIMITS.email} value={fields.email} onChange={set("email")} required />
              </Field>
            </div>
            <div className="mt-5">
              <Field id="contact-subject" n="03" label="Subject" error={errors.subject}>
                <input {...aria("subject")} className="field" maxLength={LIMITS.subject} value={fields.subject} onChange={set("subject")} required />
              </Field>
            </div>
            <div className="mt-5">
              <Field id="contact-message" n="04" label="Message" error={errors.message} hint={`${fields.message.length}/${LIMITS.message}`}>
                <textarea {...aria("message")} rows={6} className="field resize-y" maxLength={LIMITS.message} value={fields.message} onChange={set("message")} required />
              </Field>
            </div>

            {/* Honeypot: hidden from people and assistive tech; bots tend to fill it. */}
            <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
              <label htmlFor="contact-website">Leave this field empty</label>
              <input ref={honeypot} id="contact-website" name="_gotcha" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <button
                type="submit"
                disabled={sending}
                className="group inline-flex items-center gap-2 rounded-full bg-amber px-6 py-3 text-sm font-medium text-night shadow-[0_8px_30px_-10px_rgb(228_162_83/0.6)] transition-[background-color,transform] duration-300 hover:-translate-y-0.5 hover:bg-amber-bright active:translate-y-0 disabled:translate-y-0 disabled:opacity-70"
              >
                {sending ? <Loader2 className="size-4 animate-spin" /> : endpoint ? <Send className="size-4" /> : <Mail className="size-4" />}
                {sending ? "Sending…" : endpoint ? "Send message" : "Open in email app"}
              </button>
              {endpoint ? (
                <a href={buildMailto(social.email, fields)} className="text-sm text-mist underline decoration-line-strong underline-offset-4 hover:text-ivory">
                  or email me directly
                </a>
              ) : null}
            </div>

            <div id="contact-status" role="status" aria-live="polite" className="empty:hidden">
              {status.kind === "sent" ? (
                <p className="mt-6 flex items-start gap-2 rounded-xl border border-ok/40 bg-ok/10 p-3 text-sm text-ok">
                  <Check className="mt-0.5 size-4 shrink-0" /> Thanks, your message was delivered. I&apos;ll get back to you soon.
                </p>
              ) : status.kind === "error" ? (
                <p className="mt-6 flex items-start gap-2 rounded-xl border border-danger/40 bg-danger/10 p-3 text-sm text-danger">
                  <AlertCircle className="mt-0.5 size-4 shrink-0" />
                  <span>
                    {status.message}{" "}
                    <a href={buildMailto(social.email, fields)} className="underline underline-offset-4">
                      Send it by email instead
                    </a>
                    .
                  </span>
                </p>
              ) : null}
            </div>
          </form>
  );
}
