"use client";

import { useId, useState, type ReactNode } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, Pencil, Plus, Trash2, X } from "lucide-react";

/**
 * A titled group of controls. Laid out like a settings sheet: the label and
 * explanation sit in a narrow left column, the controls on the right, divided
 * by a hairline rather than wrapped in a heavy box.
 */
export function Card({ title, description, actions, children, plain = false }: { title?: ReactNode; description?: ReactNode; actions?: ReactNode; children: ReactNode; plain?: boolean }) {
  if (!title && !description) {
    return <section className={plain ? "" : "border-t border-hair pt-8"}>{children}</section>;
  }
  return (
    <section className="grid gap-x-10 gap-y-5 border-t border-hair pt-8 lg:grid-cols-[13.5rem_1fr]">
      <div className="min-w-0">
        {title ? <h3 className="text-[0.95rem] font-medium text-ivory">{title}</h3> : null}
        {description ? <p className="mt-1.5 text-[0.8rem] leading-relaxed text-mist">{description}</p> : null}
        {actions ? <div className="mt-4 flex flex-wrap gap-2">{actions}</div> : null}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

/** A contained surface, used sparingly for things that are genuinely objects (files, previews). */
export function Surface({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`relative border border-hair bg-surface/55 ${className}`}>{children}</div>;
}

export function PageTitle({ kicker, title, description, actions }: { kicker?: string; title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="mb-10 flex flex-wrap items-end justify-between gap-6">
      <div className="min-w-0 max-w-2xl">
        {kicker ? <p className="mono text-amber">{kicker}</p> : null}
        <h2 className="display mt-3 text-[2.6rem] leading-none text-ivory sm:text-[3.2rem]">{title}</h2>
        {description ? <p className="mt-4 text-[0.9rem] leading-relaxed text-mist">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </header>
  );
}

type BtnVariant = "primary" | "ghost" | "danger" | "subtle";
export function Btn({
  variant = "ghost",
  size = "md",
  className = "",
  children,
  ...rest
}: { variant?: BtnVariant; size?: "sm" | "md"; children: ReactNode } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const styles: Record<BtnVariant, string> = {
    primary: "bg-amber text-night font-medium hover:bg-amber-bright shadow-[0_6px_20px_-10px_rgb(228_162_83/0.7)]",
    ghost: "border border-ivory/12 text-ivory hover:border-amber/50 hover:text-amber-bright bg-ivory/[0.015]",
    danger: "border border-danger/30 text-danger hover:bg-danger/10",
    subtle: "text-mist hover:text-ivory hover:bg-ivory/[0.05]",
  };
  const sizes = { sm: "h-8 px-3 text-[0.8rem]", md: "h-9 px-3.5 text-[0.85rem]" };
  return (
    <button
      type="button"
      className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full transition-[background-color,border-color,color,transform] duration-200 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45 ${sizes[size]} ${styles[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export function IconBtn({ label, children, className = "", ...rest }: { label: string; children: ReactNode } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`grid size-8 shrink-0 place-items-center rounded-full text-mist transition-colors hover:bg-ivory/[0.06] hover:text-ivory disabled:pointer-events-none disabled:opacity-25 ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export function TextField({
  label,
  value,
  onChange,
  hint,
  multiline = false,
  rows = 3,
  placeholder,
  type = "text",
  error,
  mono = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: ReactNode;
  multiline?: boolean;
  rows?: number;
  placeholder?: string;
  type?: string;
  error?: string;
  mono?: boolean;
}) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="block text-[0.8rem] text-ivory-dim">
        {label}
      </label>
      <div className="mt-1.5">
        {multiline ? (
          <textarea id={id} className="field resize-y leading-relaxed" rows={rows} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} aria-invalid={error ? true : undefined} />
        ) : (
          <input id={id} type={type} className={`field ${mono ? "font-mono text-[0.82rem]" : ""}`} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} aria-invalid={error ? true : undefined} />
        )}
      </div>
      {error ? <p className="mt-1.5 text-xs text-danger">{error}</p> : hint ? <p className="mt-1.5 text-xs leading-relaxed text-mist-dim">{hint}</p> : null}
    </div>
  );
}

export function Toggle({ label, checked, onChange, description }: { label: string; checked: boolean; onChange: (v: boolean) => void; description?: string }) {
  const id = useId();
  return (
    <div className="flex items-start gap-3">
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-[1.375rem] w-10 shrink-0 rounded-full border transition-colors duration-300 ${checked ? "border-amber/80 bg-amber/85" : "border-ivory/15 bg-night"}`}
      >
        <span className={`absolute top-[2px] size-4 rounded-full bg-ivory shadow transition-[left] duration-300 ease-[var(--ease-out-soft)] ${checked ? "left-[1.2rem]" : "left-[2px]"}`} />
      </button>
      <label htmlFor={id} className="cursor-pointer select-none text-sm">
        <span className="text-ivory">{label}</span>
        {description ? <span className="block text-xs text-mist-dim">{description}</span> : null}
      </label>
    </div>
  );
}

export function move<T>(list: T[], from: number, to: number) {
  if (to < 0 || to >= list.length) return list;
  const next = list.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export function ReorderButtons({ index, length, onMove, horizontal = false }: { index: number; length: number; onMove: (to: number) => void; horizontal?: boolean }) {
  return (
    <>
      <IconBtn label="Move up" disabled={index === 0} onClick={() => onMove(index - 1)}>
        {horizontal ? <ArrowLeft className="size-3.5" /> : <ArrowUp className="size-3.5" />}
      </IconBtn>
      <IconBtn label="Move down" disabled={index === length - 1} onClick={() => onMove(index + 1)}>
        {horizontal ? <ArrowRight className="size-3.5" /> : <ArrowDown className="size-3.5" />}
      </IconBtn>
    </>
  );
}

/** One text entry per line item, with add / remove / reorder. */
export function StringList({ label, items, onChange, placeholder = "Add an item", multiline = false, hint }: { label: string; items: string[]; onChange: (v: string[]) => void; placeholder?: string; multiline?: boolean; hint?: string }) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const v = draft.trim();
    if (!v) return;
    onChange([...items, v]);
    setDraft("");
  };
  return (
    <fieldset className="min-w-0">
      <legend className="text-[0.8rem] text-ivory-dim">{label}</legend>
      {hint ? <p className="mt-0.5 text-xs text-mist-dim">{hint}</p> : null}
      {items.length ? (
        <ol className="mt-2.5 divide-y divide-hair border-y border-hair">
          {items.map((it, i) => (
            <li key={i} className="group flex items-start gap-2 py-1.5">
              <span className="mono w-6 shrink-0 pt-3.5 text-mist-dim">{String(i + 1).padStart(2, "0")}</span>
              {multiline ? (
                <textarea aria-label={`${label} ${i + 1}`} className="field resize-y border-transparent bg-transparent hover:border-hair" rows={3} value={it} onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))} />
              ) : (
                <input aria-label={`${label} ${i + 1}`} className="field border-transparent bg-transparent hover:border-hair" value={it} onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))} />
              )}
              <div className="flex shrink-0 items-center pt-1.5 opacity-60 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
                <ReorderButtons index={i} length={items.length} onMove={(to) => onChange(move(items, i, to))} />
                <IconBtn label={`Remove ${label.toLowerCase()} ${i + 1}`} onClick={() => onChange(items.filter((_, j) => j !== i))} className="hover:text-danger">
                  <Trash2 className="size-3.5" />
                </IconBtn>
              </div>
            </li>
          ))}
        </ol>
      ) : null}
      <div className="mt-2.5 flex gap-2">
        <input
          aria-label={`New ${label.toLowerCase()}`}
          className="field"
          value={draft}
          placeholder={placeholder}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
        />
        <Btn onClick={add} disabled={!draft.trim()} className="h-11">
          <Plus className="size-4" /> Add
        </Btn>
      </div>
    </fieldset>
  );
}

/** Chip editor: type and press Enter (or paste a comma-separated list). */
export function TagInput({ label, items, onChange, placeholder = "Type and press Enter" }: { label: string; items: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState<number | null>(null);
  const [editVal, setEditVal] = useState("");
  const id = useId();

  const add = (raw: string) => {
    const parts = raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .filter((s) => !items.some((x) => x.toLowerCase() === s.toLowerCase()));
    if (parts.length) onChange([...items, ...parts]);
    setDraft("");
  };
  const commitEdit = () => {
    if (editing === null) return;
    const v = editVal.trim();
    if (v) onChange(items.map((x, i) => (i === editing ? v : x)));
    setEditing(null);
  };

  return (
    <div className="min-w-0">
      <label htmlFor={id} className="block text-[0.8rem] text-ivory-dim">
        {label}
      </label>
      {items.length ? (
        <ul className="mt-2.5 flex flex-wrap gap-1.5">
          {items.map((it, i) => (
            <li key={`${it}-${i}`} className="group flex h-8 items-center rounded-full border border-ivory/12 bg-night/50 pl-3 pr-1 text-[0.82rem] text-ivory transition-colors focus-within:border-amber/50 hover:border-ivory/25">
              {editing === i ? (
                <>
                  <input
                    autoFocus
                    aria-label={`Rename ${it}`}
                    className="w-32 bg-transparent outline-none"
                    value={editVal}
                    onChange={(e) => setEditVal(e.target.value)}
                    onBlur={commitEdit}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        commitEdit();
                      } else if (e.key === "Escape") setEditing(null);
                    }}
                  />
                  <IconBtn label="Save" className="size-6" onMouseDown={(e) => e.preventDefault()} onClick={commitEdit}>
                    <Check className="size-3" />
                  </IconBtn>
                </>
              ) : (
                <>
                  <span className="pr-1">{it}</span>
                  {/* Secondary controls stay quiet until hovered or focused. */}
                  <span className="flex w-0 items-center overflow-hidden opacity-0 transition-[width,opacity] duration-200 group-focus-within:w-[4.5rem] group-focus-within:opacity-100 group-hover:w-[4.5rem] group-hover:opacity-100">
                    <IconBtn label={`Move ${it} left`} className="size-6" disabled={i === 0} onClick={() => onChange(move(items, i, i - 1))}>
                      <ArrowLeft className="size-3" />
                    </IconBtn>
                    <IconBtn label={`Move ${it} right`} className="size-6" disabled={i === items.length - 1} onClick={() => onChange(move(items, i, i + 1))}>
                      <ArrowRight className="size-3" />
                    </IconBtn>
                    <IconBtn
                      label={`Rename ${it}`}
                      className="size-6"
                      onClick={() => {
                        setEditing(i);
                        setEditVal(it);
                      }}
                    >
                      <Pencil className="size-3" />
                    </IconBtn>
                  </span>
                  <IconBtn label={`Remove ${it}`} className="size-6 hover:text-danger" onClick={() => onChange(items.filter((_, j) => j !== i))}>
                    <X className="size-3" />
                  </IconBtn>
                </>
              )}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mt-2.5 flex gap-2">
        <input
          id={id}
          className="field"
          value={draft}
          placeholder={placeholder}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              add(draft);
            }
          }}
          onPaste={(e) => {
            const t = e.clipboardData.getData("text");
            if (t.includes(",")) {
              e.preventDefault();
              add(t);
            }
          }}
        />
        <Btn onClick={() => add(draft)} disabled={!draft.trim()} className="h-11">
          <Plus className="size-4" /> Add
        </Btn>
      </div>
    </div>
  );
}

export function Notice({ tone = "info", title, children }: { tone?: "info" | "warn" | "error" | "ok"; title?: ReactNode; children?: ReactNode }) {
  const t = {
    info: { bar: "bg-ivory/30", text: "text-ivory-dim", bg: "bg-ivory/[0.025]" },
    warn: { bar: "bg-amber", text: "text-amber-bright", bg: "bg-amber/[0.06]" },
    error: { bar: "bg-danger", text: "text-danger", bg: "bg-danger/[0.07]" },
    ok: { bar: "bg-ok", text: "text-ok", bg: "bg-ok/[0.06]" },
  }[tone];
  return (
    <div className={`relative overflow-hidden py-3.5 pl-5 pr-4 text-sm leading-relaxed ${t.bg}`}>
      <span aria-hidden className={`absolute inset-y-0 left-0 w-[2px] ${t.bar}`} />
      {title ? <p className={`font-medium ${t.text}`}>{title}</p> : null}
      {children ? <div className={title ? "mt-1 text-ivory-dim" : t.text}>{children}</div> : null}
    </div>
  );
}

export function StatusPill({ tone, children }: { tone: "ok" | "muted" | "amber"; children: ReactNode }) {
  const c = { ok: "text-ok border-ok/25", muted: "text-mist border-ivory/10", amber: "text-amber border-amber/30" }[tone];
  const dot = { ok: "bg-ok", muted: "bg-mist-dim", amber: "bg-amber" }[tone];
  return (
    <span className={`mono inline-flex h-6 items-center gap-1.5 rounded-full border px-2.5 text-[0.62rem] ${c}`}>
      <span className={`size-1.5 rounded-full ${dot}`} />
      {children}
    </span>
  );
}
