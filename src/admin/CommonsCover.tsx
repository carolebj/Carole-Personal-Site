import { useState } from "react";
import type { CmsImage } from "../cms/types";

type Info = { url: string; thumburl: string; descriptionurl: string; extmetadata: Record<string,{value:string}> };
type Hit = { title:string; imageinfo?: Info[] };
function plain(value="") {
  return value.replace(/<[^>]*>/g," ").replace(/&amp;/g,"&").replace(/\s+/g," ").trim();
}

export function commonsCover(hit:Hit, subject:string): CmsImage | null {
  const info = hit.imageinfo?.[0];
  if (!info?.thumburl?.startsWith("https://upload.wikimedia.org/") ||
      !info.descriptionurl?.startsWith("https://commons.wikimedia.org/wiki/File:")) return null;
  const meta = info.extmetadata;
  const author = plain(meta?.Artist?.value);
  const license = meta?.LicenseShortName?.value;
  const licenseUrl = meta?.LicenseUrl?.value?.replace(/^http:/,"https:");
  if (!author || !/^CC BY(-SA)? [234]\.0$/.test(license) ||
      !/^https:\/\/creativecommons\.org\/licenses\/by(-sa)?\/[234]\.0\/?$/.test(licenseUrl)) return null;
  const desc = plain(meta.ImageDescription?.value);
  const title = hit.title.replace(/^File:/,"").replace(/\.[^.]+$/,"");
  // Commons frequently returns an English fallback even for French requests.
  const caption = subject.trim().replace(/\s+/g," ");
  return { url:info.thumburl, caption:{fr:caption}, alt:{fr:desc || title},
    credit:{author,source:info.descriptionurl,license,licenseUrl} };
}

export function CommonsCover({ change }: { change:(value:CmsImage)=>void }) {
  const [query,setQuery] = useState("");
  const [results,setResults] = useState<CmsImage[]>([]);
  const [status,setStatus] = useState("");
  async function search() {
    setResults([]);
    setStatus("Recherche…");
    const params = new URLSearchParams({origin:"*",action:"query",format:"json",formatversion:"2",
      generator:"search",gsrnamespace:"6",gsrsearch:query.trim()+" filetype:bitmap",gsrlimit:"15",
      prop:"imageinfo",iiprop:"url|extmetadata",iiurlwidth:"1280",iiextmetadatalanguage:"fr"});
    try {
      const response = await fetch("https://commons.wikimedia.org/w/api.php?"+params);
      const data = await response.json();
      if (!response.ok || data.error) throw Error();
      const hits:Hit[] = data.query?.pages ?? [];
      const photos = hits.map(hit=>commonsCover(hit,query)).filter((p):p is CmsImage => p !== null);
      setResults(photos);
      setStatus(photos.length ? "Vérifiez la fiche et les droits avant de choisir." : "Aucune photo avec les crédits requis.");
    } catch { setStatus("Wikimedia indisponible. Réessayez plus tard."); }
  }
  return <details className="text-sm">
    <summary className="cursor-pointer">Chercher sur Wikimedia Commons</summary>
    <input className="my-2 rounded border p-2" maxLength={42} aria-label="Sujet de la photo" value={query}
      onChange={e=>setQuery(e.target.value)} placeholder="Sujet de la photo"
      onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();if(query.trim() && status!=="Recherche…") void search();}}}/>
    <button type="button" className="p-2 underline" disabled={!query.trim() || status==="Recherche…"} onClick={search}>Rechercher</button>
    <p role="status">{status}</p>
    <div className="grid grid-cols-2 gap-3">
      {results.map(photo=><div key={photo.url}>
        <img loading="lazy" className="h-32 w-full object-cover" src={photo.url} alt={photo.alt?.fr}/>
        <p>{photo.caption?.fr}</p>
        <a className="underline" href={photo.credit?.source} target="_blank" rel="noreferrer">{photo.credit?.author} · {photo.credit?.license}</a>
        <button type="button" className="block py-2 underline" onClick={()=>{change(photo);setResults([]);setStatus("Vérifiez la légende et le texte alternatif avant publication.");}}>Choisir cette photo</button>
      </div>)}
    </div>
  </details>;
}
