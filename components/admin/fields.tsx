"use client";

import { useId, useState, type ReactNode } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, Pencil, Plus, Trash2, X } from "lucide-react";

export function Card({ title, description, actions, children }: { title?: ReactNode; description?: ReactNode; actions?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-surface/50 p-5 sm:p-6">
      {title || actions ? (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title ? <h3 className="text-base font-medium text-ivory">{title}</h3> : null}
            {description ? <p className="mt-1 text-sm text-mist">{description}</p> : null}
          </div>
          {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function PageTitle({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 className="display text-4xl text-ivory sm:text-5xl">{title}</h2>
        {description ? <p className="mt-2 max-w-2xl text-sm leading-relaxed text-mist">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

type BtnVariant = "primary" | "ghost" | "danger" | "subtle";
export function Btn({
  variant = "ghost",
  className = "",
  children,
  ...rest
}: { variant?: BtnVariant; children: ReactNode } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const styles: Record<BtnVariant, string> = {
    primary: "bg-amber text-night hover:bg-amber-bright font-medium",
    ghost: "border border-line-strong text-ivory hover:border-amber/60 hover:text-amber-bright",
    danger: "border border-danger/40 text-danger hover:bg-danger/10",
    subtle: "text-mist hover:text-ivory hover:bg-white/5",
  };
  return (
    <button type="button" className={`inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-sm transition-colors disabled:opacity-50 ${styles[variant]} ${className}`} {...rest}>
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
      className={`grid size-8 place-items-center rounded-full text-mist transition-colors hover:bg-white/5 hover:text-ivory disabled:pointer-events-none disabled:opacity-30 ${className}`}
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
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="text-sm text-ivory-dim">
        {label}
      </label>
      <div className="mt-1.5">
        {multiline ? (
          <textarea id={id} className="field resize-y leading-relaxed" rows={rows} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} aria-invalid={error ? true : undefined} />
        ) : (
          <input id={id} type={type} className="field" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} aria-invalid={error ? true : undefined} />
        )}
      </div>
      {error ? <p className="mt-1 text-xs text-danger">{error}</p> : hint ? <p className="mt-1 text-xs text-mist-dim">{hint}</p> : null}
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
        className={`relative mt-0.5 h-6 w-10 shrink-0 rounded-full border transition-colors ${checked ? "border-amber bg-amber/80" : "border-line-strong bg-night"}`}
      >
        <span className={`absolute top-0.5 size-4 rounded-full bg-ivory transition-all ${checked ? "left-[1.1rem]" : "left-0.5"}`} />
      </button>
      <label htmlFor={id} className="cursor-pointer text-sm">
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
    <fieldset>
      <legend className="text-sm text-ivory-dim">{label}</legend>
      {hint ? <p className="mt-0.5 text-xs text-mist-dim">{hint}</p> : null}
      <ul className="mt-2 space-y-2">
        {items.map((it, i) => (
          <li key={i} className="flex items-start gap-1">
            {multiline ? (
              <textarea aria-label={`${label} ${i + 1}`} className="field resize-y" rows={3} value={it} onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))} />
            ) : (
              <input aria-label={`${label} ${i + 1}`} className="field" value={it} onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))} />
            )}
            <div className="flex shrink-0 items-center pt-1">
              <ReorderButtons index={i} length={items.length} onMove={(to) => onChange(move(items, i, to))} />
              <IconBtn label={`Remove ${label.toLowerCase()} ${i + 1}`} onClick={() => onChange(items.filter((_, j) => j !== i))} className="hover:text-danger">
                <Trash2 className="size-3.5" />
              </IconBtn>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex gap-2">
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
        <Btn onClick={add} disabled={!draft.trim()} className="shrink-0">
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
    <div>
      <label htmlFor={id} className="text-sm text-ivory-dim">
        {label}
      </label>
      <ul className="mt-2 flex flex-wrap gap-1.5">
        {items.map((it, i) => (
          <li key={`${it}-${i}`} className="group flex items-center gap-0.5 rounded-full border border-line-strong bg-night/60 py-0.5 pl-3 pr-1 text-sm text-ivory">
            {editing === i ? (
              <>
                <input
                  autoFocus
                  aria-label={`Rename ${it}`}
                  className="w-32 bg-transparent py-0.5 outline-none"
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
                <span className="py-0.5">{it}</span>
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
                <IconBtn label={`Remove ${it}`} className="size-6 hover:text-danger" onClick={() => onChange(items.filter((_, j) => j !== i))}>
                  <X className="size-3" />
                </IconBtn>
              </>
            )}
          </li>
        ))}
      </ul>
      <div className="mt-2 flex gap-2">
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
        <Btn onClick={() => add(draft)} disabled={!draft.trim()} className="shrink-0">
          <Plus className="size-4" /> Add
        </Btn>
      </div>
    </div>
  );
}

export function Notice({ tone = "info", children }: { tone?: "info" | "warn" | "error" | "ok"; children: ReactNode }) {
  const t = {
    info: "border-line-strong bg-white/[0.03] text-ivory-dim",
    warn: "border-amber/40 bg-amber/10 text-amber-bright",
    error: "border-danger/40 bg-danger/10 text-danger",
    ok: "border-ok/40 bg-ok/10 text-ok",
  }[tone];
  return <div className={`rounded-xl border p-4 text-sm leading-relaxed ${t}`}>{children}</div>;
}
