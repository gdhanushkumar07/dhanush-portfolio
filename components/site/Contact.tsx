"use client";

import { useRef, useState, type FormEvent } from "react";
import { AlertCircle, ArrowUpRight, Check, Copy, Loader2, Mail, Send } from "lucide-react";
import type { PortfolioContent } from "@/lib/content";
import { LIMITS, buildMailto, getFormspreeEndpoint, submitToFormspree, validateContact, type ContactErrors, type ContactFields } from "@/lib/contact";
import { GithubIcon, LeetcodeIcon, LinkedinIcon, Reveal, SectionHeader } from "./primitives";

const EMPTY: ContactFields = { name: "", email: "", subject: "", message: "" };
type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent" } | { kind: "error"; message: string };

function CopyEmail({ email }: { email: string }) {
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
    <div className="group flex items-center gap-2 rounded-2xl border border-line bg-surface/50 p-2 pl-5">
      <Mail className="size-4 shrink-0 text-amber" />
      <a href={`mailto:${email}`} className="min-w-0 flex-1 truncate py-2 text-ivory hover:text-amber-bright">
        {email}
      </a>
      <button
        type="button"
        onClick={copy}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-line-strong px-3 py-2 text-xs text-ivory transition-colors hover:border-amber/70 hover:text-amber-bright"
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
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="text-sm text-ivory-dim">
          {label}
        </label>
        {hint ? <span className="text-xs tabular-nums text-mist-dim">{hint}</span> : null}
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

export function Contact({ content }: { content: PortfolioContent }) {
  const { contact, social } = content;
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

  const socials = [
    { label: "GitHub", href: social.github, Icon: GithubIcon },
    { label: "LinkedIn", href: social.linkedin, Icon: LinkedinIcon },
    { label: "LeetCode", href: social.leetcode, Icon: LeetcodeIcon },
  ].filter((s) => s.href);

  return (
    <section id="connect" className="section-pad relative overflow-hidden border-t border-line">
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[60%] bg-[radial-gradient(50%_60%_at_20%_0%,rgb(184_116_61/0.1),transparent_70%)]" />
      <div className="mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div className="min-w-0">
          <SectionHeader index="05" eyebrow="Connect" title={contact.heading} intro={contact.intro} />
          <Reveal delay={80} className="mt-10 space-y-6">
            {contact.availability ? (
              <p className="inline-flex items-center gap-2.5 rounded-full border border-line px-4 py-2 text-sm text-ivory-dim">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ok opacity-60 [animation-duration:2.5s]" />
                  <span className="relative inline-flex size-2 rounded-full bg-ok" />
                </span>
                {contact.availability}
              </p>
            ) : null}
            <CopyEmail email={social.email} />
            <ul className="grid gap-2 sm:grid-cols-3">
              {socials.map(({ label, href, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="group flex items-center justify-between rounded-2xl border border-line px-4 py-3.5 text-sm text-ivory transition-colors hover:border-amber/60 hover:text-amber-bright"
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="size-4" /> {label}
                    </span>
                    <ArrowUpRight className="size-4 text-mist transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-amber-bright" />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <Reveal delay={120} className="min-w-0">
          <form ref={formRef} noValidate onSubmit={onSubmit} className="relative rounded-3xl border border-line-strong bg-surface/60 p-6 sm:p-8" aria-describedby="contact-status">
            <h3 className="display text-3xl text-ivory">Send a message</h3>
            <p className="mt-2 text-sm text-mist">
              {endpoint ? "It goes straight to my inbox." : "This opens your email app with the message filled in."}
            </p>

            {!endpoint && process.env.NODE_ENV !== "production" ? (
              <p role="note" className="mt-5 rounded-xl border border-amber/40 bg-amber/10 p-3 text-sm leading-relaxed text-amber-bright">
                <strong className="font-medium">Dev note:</strong> Formspree isn&apos;t configured, so this form falls back to an email link. Set <code className="font-mono text-xs">NEXT_PUBLIC_FORMSPREE_ENDPOINT</code> in{" "}
                <code className="font-mono text-xs">.env.local</code> (see README). This note only shows in development.
              </p>
            ) : null}

            <div className="mt-7 grid gap-5 sm:grid-cols-2">
              <Field id="contact-name" label="Name" error={errors.name}>
                <input {...aria("name")} className="field" autoComplete="name" maxLength={LIMITS.name} value={fields.name} onChange={set("name")} required />
              </Field>
              <Field id="contact-email" label="Email" error={errors.email}>
                <input {...aria("email")} type="email" inputMode="email" className="field" autoComplete="email" maxLength={LIMITS.email} value={fields.email} onChange={set("email")} required />
              </Field>
            </div>
            <div className="mt-5">
              <Field id="contact-subject" label="Subject" error={errors.subject}>
                <input {...aria("subject")} className="field" maxLength={LIMITS.subject} value={fields.subject} onChange={set("subject")} required />
              </Field>
            </div>
            <div className="mt-5">
              <Field id="contact-message" label="Message" error={errors.message} hint={`${fields.message.length}/${LIMITS.message}`}>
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
                className="inline-flex items-center gap-2 rounded-full bg-amber px-6 py-3 text-sm font-medium text-night transition-colors hover:bg-amber-bright disabled:opacity-70"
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
        </Reveal>
      </div>
    </section>
  );
}
