import { MediaImage } from "../components/MediaImage";
import { SiteLink } from "../routing/LocalizedLink";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline";
import { mountGallery } from "./blogGallery";
import { useEffect, useRef } from "react";
import "./blogBody.css";

function inline(text: string) {
  return text.split(/(\[[^\]\n]+\]\((?:https?:\/\/|\/|#|mailto:|tel:)[^\s)]+\))/gi).map((part,i) => {
    const link = part.match(/^\[([^\]]+)\]\((.+)\)$/);
    return link ? <SiteLink className="blog-link" key={i} href={link[2]}>{link[1]}</SiteLink> : part;
  });
}

function parseImage(text: string) {
  return text.match(/^!\[([^\]]+)\]\((https:\/\/[^\s)]+|\/(?!\/)[^\s)]+)\)(?:\n(.+))?$/);
}

function Gallery({slides, english}: { slides: RegExpMatchArray[]; english:boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current) return mountGallery(ref.current);
  }, [slides.length]);
  return <div ref={ref} className="blog-gallery" role="group" aria-label={english ? "Image gallery" : "Galerie d’images"}>
    <div aria-live="polite" aria-atomic="true">
      {slides.map((slide,n) => <figure key={n} hidden={n!==0}>
        <MediaImage src={slide[2]} alt={slide[1]} loading="lazy" />
        <figcaption>{n+1} / {slides.length}{slide[3] && <> · {inline(slide[3])}</>}</figcaption>
      </figure>)}
    </div>
    <div className="gallery-controls">
      <button type="button" data-step="-1" aria-label={english ? "Previous image" : "Image précédente"}><ChevronLeftIcon aria-hidden="true"/></button>
      {slides.map((_,n) => <button key={n} type="button" data-slide={n} aria-current={n===0} aria-label={`Image ${n+1}`} />)}
      <button type="button" data-step="1" aria-label={english ? "Next image" : "Image suivante"}><ChevronRightIcon aria-hidden="true"/></button>
    </div>
  </div>;
}

function block(text: string, i: number, english:boolean) {
  if (text.startsWith(":::galerie\n") && text.endsWith("\n:::")) {
    const slides = text.split("\n").slice(1,-1).join("\n").split("\n---\n").map(parseImage);
    if (slides.length > 1 && slides.every((item): item is RegExpMatchArray => item !== null))
      return <Gallery key={i} slides={slides} english={english}/>;
  }
  const image = parseImage(text);
  if (image) return <figure key={i}><MediaImage loading="lazy" className="w-full rounded-lg" src={image[2]} alt={image[1]} />{image[3] && <figcaption className="mt-2 text-sm">{inline(image[3])}</figcaption>}</figure>;
  if (text.startsWith("> ")) return <blockquote key={i} className="font-serif text-2xl text-text-primary">{inline(text.slice(2))}</blockquote>;
  if (text.startsWith("## ")) return <h2 key={i} tabIndex={-1} id={`section-${i}`} className="font-serif text-[30px] leading-9 text-text-primary">{text.slice(3)}</h2>;
  const lines = text.split("\n");
  if (lines.length > 1 && lines.every(line => /^\|.+\|$/.test(line))) {
    const [headers,...rows] = lines.map(line => line.slice(1,-1).split("|").map(cell => cell.trim()));
    if (rows.every(row => row.length === headers.length)) return <div className="blog-sheet" key={i}>
      <table><thead><tr>{headers.map((cell,j) => <th scope="col" key={j}>{cell}</th>)}</tr></thead>
      <tbody>{rows.map((row,k) => <tr key={k}>{row.map((cell,j) => <td key={j} data-label={headers[j]}>{inline(cell)}</td>)}</tr>)}</tbody></table>
    </div>;
  }
  return <p key={i}>{inline(text)}</p>;
}

export function BlogBody({ paragraphs, english=false }: { paragraphs: string[]; english?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const links = paragraphs.map((p,i) => p.startsWith("## ") ?
    <a key={i} href={`#section-${i}`}><span>{p.slice(3)}</span></a> : null).filter(Boolean);
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const headings = Array.from(node.querySelectorAll("h2"));
    const anchors = node.querySelectorAll("nav a");
    const update = () => {
      let current = 0;
      headings.forEach((h,i) => { if (h.getBoundingClientRect().top <= window.innerHeight * .35) current = i; });
      anchors.forEach((a,i) => a.setAttribute("aria-current", i === current ? "location" : "false"));
    };
    update();
    window.addEventListener("scroll",update);
    window.addEventListener("resize",update);
    return () => {
      window.removeEventListener("scroll",update);
      window.removeEventListener("resize",update);
    };
  },[paragraphs]);
  const label = english ? "In this article" : "Dans cet article";
  return <div ref={root} className="blog-body space-y-6 text-[17px] leading-8 text-text-secondary">
    {links.length > 1 && <>
      <nav className="blog-track" aria-label={label}>{links}</nav>
      <details className="blog-menu"><summary>{label}</summary>{links}</details>
    </>}
    {paragraphs.map((text,i)=>block(text,i,english))}
  </div>;
}
