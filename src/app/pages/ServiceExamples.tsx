import { useState } from "react";
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon } from "@heroicons/react/24/outline";
import type { serviceFolio } from "./serviceFolios";

type Note = NonNullable<ReturnType<typeof serviceFolio>>;

function IdentityStudy({ en }: { en: boolean }) {
  const [index, setIndex] = useState(0);
  const slides = en ? [
    ["Logo and symbol", "The flower works alone as an avatar. The full name sits beside it on wider formats."],
    ["Colour and typography", "Plum anchors the headlines. Apricot and ivory give the text room to breathe."],
    ["Stationery", "The symbol sits on the back of a card. The front keeps the name and contact details together."],
  ] : [
    ["Logo et symbole", "La fleur seule sert d’avatar. Quand la place le permet, elle accompagne le nom complet."],
    ["Couleurs et typographie", "Le prune souligne les titres. L’abricot et l’ivoire servent de fonds pour les textes."],
    ["Papeterie", "Au dos de la carte, la fleur occupe tout l’espace. Au recto, le nom et les coordonnées se lisent ensemble."],
  ];
  const flower = <svg viewBox="0 0 100 100" className="size-[1em]" fill="currentColor" aria-hidden="true">
    {Array.from({length: 8}, (_, i) => <ellipse key={i} cx="50" cy="26" rx="10" ry="23" transform={`rotate(${45*i} 50 50)`} />)}
  </svg>;
  return <section className="mt-8 grid overflow-hidden rounded-2xl bg-surface-accent-muted md:grid-cols-[3fr_2fr]" aria-label={en ? "Brand example" : "Exemple d’identité"}>
    <div aria-hidden="true" className="flex aspect-[3/2] w-full items-center justify-center overflow-hidden bg-[#f4b497] font-serif text-[clamp(2rem,7vw,6rem)] leading-none tracking-tight text-[#521b36]">
      {index===0 && <div className="flex items-center gap-[.2em]">{flower}Orée</div>}
      {index===1 && <div className="grid w-full grid-cols-3 text-center"><span className="bg-[#521b36] py-[.55em] text-[#fff6df]">Aa</span><i className="py-[.55em]">Aa</i><span className="bg-[#fff6df] py-[.55em]">Aa</span></div>}
      {index===2 && <><div className="grid aspect-[1.7] w-[44%] -rotate-12 place-items-center bg-[#521b36] text-[#f4b497] shadow-xl">{flower}</div>
      <div className="-ml-[9%] mt-[13%] flex aspect-[1.7] w-[44%] rotate-6 flex-col justify-between bg-[#fff6df] p-[3%] text-[.5em] shadow-xl">Orée<span className="font-sans text-[.36em] tracking-normal">bonjour@oree.example</span></div></>}
    </div>
    <div className="self-center p-6 lg:p-10">
      <strong className="text-sm text-text-accent">{en ? "Orée · Fictional brand study" : "Orée · Maquette fictive"}</strong>
      <div aria-live="polite"><h3 className="mt-3 font-serif text-3xl">{slides[index][0]}</h3><p className="mt-3 text-text-secondary">{slides[index][1]}</p></div>
      <div className="mt-6 flex gap-3">{[-1,1].map(step=>{
        const Icon = step<0 ? ArrowLeftIcon : ArrowRightIcon;
        return <button key={step} type="button" className="grid size-12 place-items-center rounded-full border border-current/40 hover:bg-surface-accent-muted" aria-label={step<0 ? en ? "Previous visual" : "Visuel précédent" : en ? "Next visual" : "Visuel suivant"} onClick={()=>setIndex(i=>(i+step+slides.length)%slides.length)}><Icon className="size-5"/></button>;
      })}</div>
    </div>
  </section>;
}

export function ServiceExamples({note,en}:{note:Note; en:boolean}) {
  return <section className="mt-14 border-t border-current/25 pt-8">
    <h2 className="font-serif text-4xl tracking-tight lg:text-5xl">{note.examples.some(item=>!item.link) ? en ? "My approach in practice" : "Ma méthode en pratique" : en ? "Selected work" : "Quelques réalisations"}</h2>
    <div className="mt-7 grid gap-5 md:grid-cols-2">
      {note.examples.map(({label,title,body,link})=><article key={title} className="flex flex-col items-start rounded-2xl border border-current/20 p-6 lg:p-8">
        <strong className="text-sm text-text-accent">{label}</strong>
        <h3 className="mt-3 font-serif text-3xl">{title}</h3>
        <p className="mb-4 mt-3 max-w-[50ch] leading-relaxed text-text-secondary">{body}</p>
        {link && <a className="mt-auto inline-flex min-h-11 items-center gap-2 text-sm font-medium text-text-accent hover:underline" aria-label={link[0]+" · "+title} href={link[1]}>{link[0]}<ArrowUpRightIcon className="size-4"/></a>}
      </article>)}
    </div>
    {note.image==="identite" && <IdentityStudy en={en}/>}
  </section>;
}
