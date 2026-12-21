import { useEffect, useId, useRef, useState } from "react";
import { answered, exclusive, selectChoice, type Question } from "./offerModel";

export function QuestionHelp({ label, text }: { label: string; text: string }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const pinned = useRef(false);
  const outer = useRef<HTMLSpanElement>(null);
  const timer = useRef<number>();
  const cancel = () => window.clearTimeout(timer.current);
  const close = () => { cancel(); pinned.current = false; setOpen(false); };
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    const outside = (e: PointerEvent) => { if (!outer.current?.contains(e.target as Node)) close(); };
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", outside);
    return () => { cancel(); document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", outside); };
  }, [open]);
  return <span ref={outer} className="relative inline-block align-middle"
    onPointerEnter={e => { if (e.pointerType !== "touch") { cancel(); setOpen(true); } }}
    onPointerLeave={() => { if (!pinned.current) timer.current = window.setTimeout(close, 150); }}>
    <button type="button" aria-label={label} aria-expanded={open} aria-describedby={open ? id : undefined}
      onFocus={e => { if (e.currentTarget.matches(":focus-visible")) setOpen(true); }}
      onBlur={() => { if (!pinned.current) close(); }}
      onClick={() => { if (pinned.current) close(); else { pinned.current = true; setOpen(true); } }}
      className="ms-1 inline-grid size-7 place-items-center rounded text-text-accent hover:bg-surface-accent-muted">
      <span aria-hidden="true" className="grid size-4 place-items-center rounded-full border border-current text-[10px]">i</span>
    </button>
    {open && <span id={id} role="tooltip" className="fixed inset-x-4 bottom-5 z-30 whitespace-normal rounded-xl border border-border-accent bg-surface-panel p-3 text-sm font-normal text-text-primary shadow-lg sm:absolute sm:inset-x-auto sm:bottom-auto sm:end-0 sm:top-full sm:w-64">{text}</span>}
  </span>;
}

type Props = {
  validate?: boolean;
  field: Question;
  values?: string[];
  onChange: (next: string[]) => void;
  en: boolean;
};

export function OfferQuestion({ field, values = [], onChange, en, validate = false }: Props) {
  const invalid = validate && !field.optional && !answered(field, values);
  const lang = en ? 1 : 0;
  const id = "offer-" + field.key;
  const text = field.label[lang];
  const tail = text.search(/\S+\s+\?$|\S+$/);
  const question = <div className="font-medium">
    <span id={id}>{text.slice(0, tail)}</span><span className="whitespace-nowrap"><span id={id + "-tail"}>{text.slice(tail)}</span>
      <QuestionHelp label={(en ? "Help: " : "Aide : ") + text} text={field.help[lang]} />
    </span>
    {field.optional && <span className="ms-1 text-xs font-normal text-text-secondary">{en ? "Optional" : "Facultatif"}</span>}
  </div>;
  const attrs = { "aria-labelledby": id + " " + id + "-tail", "aria-invalid": invalid || undefined, "aria-describedby": invalid ? id + "-error" : undefined };
  const input = {
    ...attrs, value: values[0] ?? "", placeholder: "example" in field ? field.example[lang] : undefined,
    className: "mt-2 block w-full rounded-xl border border-border-accent bg-transparent p-3 font-normal aria-[invalid=true]:border-rose-700",
  };
  return <div>
    {question}
    {"options" in field ? <>
      {field.limit && <p className="mt-1 text-sm text-text-secondary">
        {en ? `Choose up to ${field.limit}.` : `Jusqu’à ${field.limit} choix.`}
      </p>}
      <div {...attrs} role={field.kind === "single" ? "radiogroup" : "group"} className="mt-2 flex flex-wrap gap-2">
        {field.options.map(([key, fr, english]) => {
          const checked = values.includes(key);
          const atLimit = !!field.limit && values.length >= field.limit && !checked && !exclusive(key);
          return <label key={key} className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border border-border-accent px-3 py-2 text-sm has-[:checked]:bg-surface-accent-muted has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-55 has-[:focus-visible]:ring-2">
            <input type={field.kind === "single" ? "radio" : "checkbox"} name={id} value={key} checked={checked} disabled={atLimit}
              onChange={() => onChange(selectChoice(field, values, key))} />
            {en ? english : fr}
          </label>;
        })}
      </div>
    </> : field.kind === "line"
      ? <input {...input} maxLength={180} onChange={e => onChange([e.target.value])} />
      : <textarea {...input} rows={5} maxLength={3000} onChange={e => onChange([e.target.value])} />}
    {invalid && <p id={id + "-error"} className="mt-1 text-sm text-rose-700 dark:text-rose-300">
      {en ? "Please answer this question." : "Merci de préciser ce point."}
    </p>}
  </div>;
}
