import { useState } from "react";
import { getSupabase } from "../lib/supabase";

type Point = { fr?: string; en?: string };

async function suggest(text: string): Promise<string[]> {
  const session = await getSupabase()?.auth.getSession();
  const token = session?.data.session?.access_token;
  if (!token) throw new Error("La génération nécessite une session du dashboard.");
  const response = await fetch("/api/translate", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
    body: JSON.stringify({ task: "blogTakeaways", text }),
    signal: AbortSignal.timeout(45000),
  });
  if (!response.ok || !response.headers.get("content-type")?.includes("application/json")) {
    throw new Error("Service de résumé indisponible. Vous pouvez toujours rédiger vos points.");
  }
  const data = await response.json();
  if (!Array.isArray(data.points) || !data.points.every((p:unknown) => typeof p === "string")) {
    throw new Error("Aucune proposition exploitable.");
  }
  return data.points;
}

export function BlogTakeaways({ body, points, change }: {
  body: string; points: Point[]; change: (points: Point[]) => void;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [ideas, setIdeas] = useState<string[]>([]);
  const [source, setSource] = useState("");
  const text = body.trim();
  const stale = source !== text;
  async function generate() {
    setPending(true);
    setError("");
    try {
      const result = await suggest(text);
      setSource(text);
      setIdeas(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Impossible de générer le résumé.");
    } finally {
      setPending(false);
    }
  }
  const available = ideas.filter(idea => !points.some(point => point.fr?.trim() === idea.trim()));
  return <div className="space-y-3 text-sm">
    <p>Vous pouvez écrire vos points ci-dessous ou envoyer le contenu français à OpenAI pour obtenir des suggestions. Vous choisissez les points à ajouter, puis vous pouvez les modifier.</p>
    <button type="button" className="rounded-md border border-border-subtle px-3 py-2 disabled:opacity-50"
      onClick={generate} disabled={pending || !text || text.length > 40000}>
      {pending ? "Lecture en cours…" : "Proposer les points à retenir"}
    </button>
    {!text && <p>Rédigez d’abord le contenu français.</p>}
    {text.length > 40000 && <p>La génération est limitée à 40 000 caractères.</p>}
    {error && <p role="alert">{error}</p>}
    {ideas.length > 0 && <div className="space-y-3" aria-live="polite">
      {stale ? <p>Le texte a changé. Relancez la génération pour actualiser les suggestions.</p> :
        available.length ? available.map(idea => <div key={idea} className="border-l border-border-subtle pl-3">
          <p>{idea}</p>
          <button type="button" className="py-2 underline" disabled={pending}
            onClick={() => change([...points, { fr: idea, en: "" }])}>Ajouter ce point</button>
        </div>) : <p>Ces points figurent déjà dans la liste.</p>}
      <button type="button" onClick={() => setIdeas([])}>Fermer les suggestions</button>
    </div>}
  </div>;
}
