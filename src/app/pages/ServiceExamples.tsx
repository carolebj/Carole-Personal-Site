import { SiteLink } from "../routing/LocalizedLink";
import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import { ArrowUpRightIcon } from "@heroicons/react/24/outline";
import { MediaImage } from "../components/MediaImage";
import {
  Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi,
} from "../components/ui/carousel";
import { identityExamples, type serviceFolio } from "./serviceFolios";

type Note = ReturnType<typeof serviceFolio>;

const control = "static size-12 translate-y-0 rounded-full border-current bg-transparent text-text-accent hover:bg-surface-accent-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-accent";

function IdentityStudy({ en }: { en: boolean }) {
  const items = identityExamples;
  const language = en ? "en" : "fr";
  const [detail, setDetail] = useState(false);
  const reduced = useReducedMotion();
  const [api, setApi] = useState<CarouselApi>();
  const [index, setIndex] = useState(0);
  const active = items[index] ?? items[0];

  useEffect(() => {
    if (!api) return;
    const sync = () => setIndex(api.selectedScrollSnap());
    const changeProject = () => { sync(); setDetail(false); };
    sync();
    api.on("select", changeProject).on("reInit", sync);
    return () => { api.off("select", changeProject).off("reInit", sync); };
  }, [api]);

  if (!active) return null;

  const { title, source, summary, discipline } = active;
  const multiple = items.length > 1;
  return (
    <Carousel
      aria-label={en ? "Selected visual identities" : "Sélection d’identités visuelles"}
      aria-roledescription={en ? "carousel" : "carrousel"}
      opts={{ loop: multiple, duration: reduced ? 0 : 24 }}
      setApi={setApi}
      className="mt-14 border-t border-current/25 pt-8"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-serif text-4xl tracking-tight lg:text-5xl">
          {en ? "Selected work" : "Quelques réalisations"}
        </h2>
        {multiple && (
          <div className="flex gap-3">
            <CarouselPrevious className={control} aria-label={en ? "Previous project" : "Projet précédent"} />
            <CarouselNext className={control} aria-label={en ? "Next project" : "Projet suivant"} />
          </div>
        )}
      </div>
      <div className="grid overflow-hidden rounded-2xl bg-surface-accent-muted lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <CarouselContent className="ml-0">
          {items.map((work, i) => (
            <CarouselItem key={work.id} className="pl-0" aria-hidden={i !== index}
              aria-label={work.title} aria-roledescription={en ? "project" : "projet"}>
              <MediaImage src={detail && i === index ? work.detailImage.url : work.coverImage.url}
                alt={(detail && i === index ? work.detailImage : work.coverImage).alt[language]}
                loading="lazy" className="aspect-[4/3] w-full object-cover" />
            </CarouselItem>
          ))}
        </CarouselContent>
        <div className="min-w-0 self-center px-6 py-7 md:p-6 lg:p-10">
          <div aria-live="polite" aria-atomic="true">
            <p className="text-sm font-semibold text-text-accent">{discipline[language]}</p>
            <h3 className="mt-3 text-balance font-serif text-3xl leading-tight lg:text-4xl">{title}</h3>
            <p className="mt-3 max-w-[42ch] text-pretty leading-relaxed text-text-secondary">{summary[language]}</p>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
            <button type="button" onClick={() => setDetail(value => !value)}
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-current/50 px-5 py-2 font-semibold text-text-accent hover:bg-surface-panel">
              {detail ? en ? "Back to first image" : "Revoir le visuel" : en ? "See detail" : "Voir le détail"}
            </button>
            <SiteLink className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-text-accent hover:underline"
              href={source} aria-label={(en ? "View on Behance" : "Voir sur Behance") + " · " + title}>
              {en ? "View on Behance" : "Voir sur Behance"}
              <ArrowUpRightIcon className="size-4 shrink-0" aria-hidden="true" />
            </SiteLink>
          </div>
        </div>
      </div>
    </Carousel>
  );
}

export function ServiceExamples({note,en}:{note:Note; en:boolean}) {
  if (note.image === "identite") return <IdentityStudy en={en} />;
  if (!note.examples.length) return null;
  return <section className="mt-14 border-t border-current/25 pt-8">
    <h2 className="font-serif text-4xl tracking-tight lg:text-5xl">{note.examples.some(item=>!item.link) ? en ? "My approach in practice" : "Ma méthode en pratique" : en ? "Selected work" : "Quelques réalisations"}</h2>
    <div className="mt-7 grid gap-5 md:grid-cols-2">
      {note.examples.map(({label,title,body,link})=><article key={title} className="flex flex-col items-start rounded-2xl border border-current/20 p-6 lg:p-8">
        <strong className="text-sm text-text-accent">{label}</strong>
        <h3 className="mt-3 font-serif text-3xl">{title}</h3>
        <p className="mb-4 mt-3 max-w-[50ch] leading-relaxed text-text-secondary">{body}</p>
        {link && <SiteLink className="mt-auto inline-flex min-h-11 items-center gap-2 text-sm font-medium text-text-accent hover:underline" aria-label={link[0]+" · "+title} href={link[1]}>{link[0]}<ArrowUpRightIcon className="size-4"/></SiteLink>}
      </article>)}
    </div>
  </section>;
}
