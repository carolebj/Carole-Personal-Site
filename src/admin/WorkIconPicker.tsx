import { useState } from "react";
import { normaliseTerms, suggestWorkIcon, workIcons } from "../app/workIcons";

export function WorkIconPicker({ value, context, onChange }: {
  value: unknown;
  context: string;
  onChange: (value: string) => void;
}) {
  const [query, setQuery] = useState("");
  const suggestion = suggestWorkIcon(context);
  const current = workIcons.find(item => item.value === value);
  const matches = workIcons.filter(item =>
    normaliseTerms(item.label + " " + item.terms).includes(normaliseTerms(query.trim())),
  );
  return (
    <fieldset className="min-w-0">
      <legend className="text-sm font-semibold">Illustration · {current?.label ?? "Étoiles par défaut"}</legend>
      <input type="search" aria-label="Rechercher une icône" placeholder="Rechercher une icône ou un thème"
        className="mt-3 w-full rounded-lg border border-border-subtle bg-surface-page px-3 py-3 text-sm"
        value={query} onChange={e => setQuery(e.target.value)} />
      {suggestion && suggestion !== current && (
        <button type="button" onClick={() => { onChange(suggestion.value); setQuery(""); }}
          className="flex min-h-11 items-center gap-2 text-sm font-medium text-text-accent hover:underline">
          <suggestion.Icon aria-hidden="true" className="size-5" />
          Utiliser la suggestion « {suggestion.label} »
        </button>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {matches.map(({ value: id, label, Icon }) => (
          <button key={id} type="button" aria-pressed={id === value} onClick={() => onChange(id)}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border-subtle px-3 text-sm hover:border-border-accent aria-pressed:border-border-accent aria-pressed:bg-surface-accent-muted">
            <Icon aria-hidden="true" className="size-5" />{label}
          </button>
        ))}
        {!matches.length && <p role="status" className="text-sm">Aucune icône trouvée. Essayez un autre mot.</p>}
      </div>
    </fieldset>
  );
}
