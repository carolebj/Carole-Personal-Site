import { MediaImage } from "../components/MediaImage";
import { useRef, useState } from "react";
import { useIdentityField, useProject } from "./ProjectDraft";
import { ReferenceNotes, type Translate } from "./ReferenceEditor";

type ImageRef = { id: number; name: string; file: File; url: string; caption: string };
export type IdentityReference = { id: number; notes: string; like: string; avoid: string; images: ImageRef[] };
export const blankReference = (id: number): IdentityReference => ({ id, notes: "", like: "", avoid: "", images: [] });
export const referenceHasContent = (ref: IdentityReference) => Boolean(ref.notes || ref.like.trim() || ref.avoid.trim() || ref.images.length);
const accepted = new Set(["image/jpeg", "image/png", "image/webp"]);

export function useLocalIdentityReferences() {
  const [references, setReferences] = useIdentityField("references");
  const { urls, nextId: next } = useProject();
  const image = (file: File): ImageRef => {
    const url = URL.createObjectURL(file);
    urls.current.add(url);
    return { id: next.current++, name: file.name, file, url, caption: "" };
  };
  const release = (image: ImageRef) => { URL.revokeObjectURL(image.url); urls.current.delete(image.url); };
  return { references, setReferences, next, image, release };
}

export function IdentityReferences({ model, tw, readOnly = false }: {
  model: ReturnType<typeof useLocalIdentityReferences>; tw: Translate; readOnly?: boolean;
}) {
  const { references, setReferences, next, image, release } = model;
  const active = readOnly ? references.filter(referenceHasContent) : references;
  if (!active.length) return null;
  return <section className="space-y-4">
    <h2 className="font-serif text-2xl">{tw("Vos références", "Your references")}</h2>
    {!readOnly && <p className="text-sm text-text-secondary">{tw(
      "Une référence peut être une marque locale sans lien, une photo ou un croquis. Dites-moi ce que vous voudriez retrouver ou éviter. Texte et images sont facultatifs : l’un peut suffire.",
      "A reference can be a local brand without a link, a photo or a sketch. Tell me what to keep or avoid. A note or an image on its own is fine.",
    )}</p>}
    {active.map((ref, i) => <ReferenceCard key={ref.id} refData={ref} index={i} tw={tw} readOnly={readOnly} remaining={8 - references.reduce((total, item) => total + item.images.length, 0)} addImage={image} release={release}
      update={update => setReferences(prev => prev.map(x => x.id === ref.id ? { ...x, ...update } : x))}
      remove={() => { ref.images.forEach(release); setReferences(prev => prev.length > 1 ? prev.filter(x => x.id !== ref.id) : [blankReference(next.current++)]); }} />)}
    {!readOnly && references.length < 10 && <button type="button" className="min-h-11 text-text-accent underline" onClick={() => setReferences(prev => [...prev, blankReference(next.current++)])}>
      + {tw("Ajouter une référence", "Add a reference")}
    </button>}
  </section>;
}

function ReferenceCard({ refData: ref, index, tw, readOnly, remaining, addImage, release, update, remove }: {
  refData: IdentityReference; index: number; remaining: number; tw: Translate; readOnly: boolean;
  addImage: (file: File) => ImageRef; release: (image: ImageRef) => void;
  update: (update: Partial<IdentityReference>) => void; remove: () => void;
}) {
  const picker = useRef<HTMLInputElement>(null);
  const [feedback, setFeedback] = useState("");
  const add = (files: FileList | null) => {
    if (!files || !files.length) return;
    const valid = Array.from(files).filter(file => accepted.has(file.type) && file.size > 0 && file.size <= 5 * 1024 * 1024);
    const usable = valid.slice(0, Math.min(remaining, 5 - ref.images.length)).map(addImage);
    if (usable.length) update({ images: [...ref.images, ...usable] });
    setFeedback(usable.length !== files.length ? tw("Certaines images n’ont pas été ajoutées. Maximum : 5 par référence, 8 au total, 5 Mo par image JPG, PNG ou WebP.", "Some images weren’t added. Limit: 5 per reference, 8 total, 5 MB per JPG, PNG or WebP.") : "");
  };
  const name = `${tw("Référence", "Reference")} ${index + 1}`;
  return <div className="min-w-0 space-y-3 rounded-xl border border-border-accent p-3 sm:p-4"
    onDragOver={readOnly ? undefined : e => { if (e.dataTransfer.types.includes("Files")) e.preventDefault(); }}
    onDrop={readOnly ? undefined : e => { if (e.dataTransfer.files.length) { e.preventDefault(); add(e.dataTransfer.files); } }}>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="font-medium">{name}</h3>
      {!readOnly && <button type="button" onClick={remove} className="min-h-11 text-sm text-text-accent underline" aria-label={`${tw("Retirer", "Remove")} ${name}`}>{tw("Retirer", "Remove")}</button>}
    </div>
    {!readOnly && <input ref={picker} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={e => { add(e.target.files); e.target.value = ""; }} />}
    {(!readOnly || ref.notes) && <ReferenceNotes label={`${name} · ${tw("Notes et liens", "Notes and links")}`} initial={ref.notes}
      onChange={notes => update({ notes })} tw={tw} readOnly={readOnly} onImages={!readOnly ? () => picker.current?.click() : undefined} />}
    {!readOnly && <p className="text-xs text-text-secondary">{tw("JPG, PNG ou WebP, 5 Mo par image. Jusqu’à 5 par référence et 8 au total. Transfert privé à l’envoi uniquement.", "JPG, PNG or WebP, 5 MB each. Up to 5 per reference and 8 total. Uploaded privately only when you send.")}</p>}
    {feedback && <p role="status" className="text-sm text-text-accent">{feedback}</p>}
    {ref.images.length > 0 && <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] gap-3">{ref.images.map(img => <li key={img.id} className="min-w-0 rounded-lg bg-surface-page p-2">
      <MediaImage src={img.url} alt={img.caption || img.name} className="h-24 w-full rounded-md object-contain" />
      <p className="break-all text-xs">{img.name}</p>
      {readOnly ? img.caption && <p className="break-words text-sm">{img.caption}</p> : <>
        <input maxLength={500} value={img.caption} placeholder={tw("Ex. La forme du symbole", "E.g. The shape of the mark")} aria-label={`${tw("Légende de", "Caption for")} ${img.name}`}
          onChange={e => update({ images: ref.images.map(x => x.id === img.id ? { ...x, caption: e.target.value } : x) })}
          className="mt-2 w-full rounded border border-border-accent bg-transparent p-1 text-sm"/>
        <button type="button" aria-label={`${tw("Retirer", "Remove")} ${img.name}`} onClick={() => { release(img); update({ images: ref.images.filter(x => x.id !== img.id) }); }}
          className="min-h-11 text-sm text-text-accent underline">{tw("Retirer l’image", "Remove image")}</button>
      </>}
    </li>)}</ul>}
    {(["like", "avoid"] as const).map(key => {
      const label = key === "like" ? tw("Ce que j’aime", "What I like") : tw("Ce que je veux éviter", "What I want to avoid");
      return readOnly ? ref[key].trim() && <div key={key}><strong>{label}</strong><p className="whitespace-pre-wrap break-words">{ref[key]}</p></div> :
        <label key={key} className="block text-sm font-medium">{label}<input maxLength={1000} value={ref[key]} onChange={e => update({ [key]: e.target.value })}
          placeholder={key === "like" ? tw("Ex. La simplicité des formes", "E.g. The simplicity of the shapes") : tw("Ex. Les lettres difficiles à lire", "E.g. Lettering that’s hard to read")}
          className="mt-1 block w-full rounded-lg border border-border-accent bg-transparent p-2 font-normal"/></label>;
    })}
  </div>;
}
