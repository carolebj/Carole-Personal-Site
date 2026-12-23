import { useEffect, useId, useRef, useState } from "react";
import { ListBulletIcon, LinkIcon, NumberedListIcon, PhotoIcon } from "@heroicons/react/24/outline";

export type Translate = (fr: string, en: string) => string;

export function normalizeReferenceLink(raw: string) {
  const input = raw.trim();
  if (!input || /[\s\\]/.test(input)) return "";
  const explicit = /^[a-z][a-z\d+.-]*:/i.test(input);
  if (explicit && !/^https?:\/\//i.test(input)) return "";
  try {
    const url = new URL(explicit ? input : `https://${input}`);
    return url.username || url.password || (!explicit && !url.hostname.includes(".")) ? "" : url.href;
  } catch { return ""; }
}

const allowed = new Set(["P", "DIV", "BR", "B", "STRONG", "I", "EM", "UL", "OL", "LI", "A"]);
function cleanNotes(html: string) {
  const template = document.createElement("template");
  template.innerHTML = html;
  const output = document.createElement("div");
  function copy(source: Node, parent: Node) {
    if (source.nodeType === Node.TEXT_NODE) { parent.appendChild(document.createTextNode(source.textContent ?? "")); return; }
    if (!(source instanceof Element) || ["SCRIPT", "STYLE", "IFRAME", "OBJECT"].includes(source.tagName)) return;
    const href = source.tagName === "A" ? normalizeReferenceLink(source.getAttribute("href") ?? "") : "";
    const retain = allowed.has(source.tagName) && (source.tagName !== "A" || href);
    const target = retain ? document.createElement(source.tagName) : parent;
    if (href && target instanceof HTMLAnchorElement) {
      target.href = href; target.target = "_blank"; target.rel = "noopener noreferrer";
    }
    source.childNodes.forEach(child => copy(child, target));
    if (target !== parent) parent.appendChild(target);
  }
  template.content.childNodes.forEach(child => copy(child, output));
  return output.textContent?.trim() ? output.innerHTML : "";
}

export function ReferenceNotes({ label, initial, onChange, tw, readOnly = false, onImages }: {
  label: string; initial: string; onChange?: (html: string) => void; tw: Translate; readOnly?: boolean; onImages?: () => void;
}) {
  const editor = useRef<HTMLDivElement>(null);
  const selection = useRef<Range>();
  const [showLink, setLink] = useState(false);
  const [url, setUrl] = useState("");
  const [error, setError] = useState(false);
  const [formats, setFormats] = useState<string[]>([]);
  useEffect(() => { if (editor.current) editor.current.innerHTML = cleanNotes(initial); }, []);
  const sync = () => { if (editor.current) onChange?.(cleanNotes(editor.current.innerHTML)); };
  const capture = () => {
    const sel = window.getSelection();
    if (sel?.rangeCount && editor.current?.contains(sel.getRangeAt(0).commonAncestorContainer)) {
      selection.current = sel.getRangeAt(0).cloneRange();
      setFormats(["bold", "italic", "insertUnorderedList", "insertOrderedList"].filter(cmd => document.queryCommandState(cmd)));
    }
  };
  const restore = () => {
    const target = editor.current;
    if (!target) return;
    target.focus();
    const saved = selection.current;
    const range = saved && target.contains(saved.commonAncestorContainer) ? saved : document.createRange();
    if (range !== saved) { range.selectNodeContents(target); range.collapse(false); }
    const sel = window.getSelection();
    sel?.removeAllRanges(); sel?.addRange(range);
  };
  const addLink = () => {
    const href = normalizeReferenceLink(url);
    if (!href) { setError(true); return; }
    restore();
    if (!window.getSelection()?.isCollapsed) document.execCommand("createLink", false, href);
    else {
      const link = document.createElement("a"); link.href = href; link.textContent = href;
      document.execCommand("insertHTML", false, ` ${link.outerHTML} `);
    }
    // createLink only sets href. Protect the current form even before the saved notes are reopened.
    editor.current?.querySelectorAll("a").forEach(anchor => {
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
    });
    sync(); capture(); setLink(false); setUrl(""); setError(false);
  };
  const tools = [
    ["bold", tw("Gras", "Bold"), <strong>B</strong>],
    ["italic", tw("Italique", "Italic"), <em>I</em>],
    ["insertUnorderedList", tw("Liste à puces", "Bulleted list"), <ListBulletIcon className="size-5" />],
    ["insertOrderedList", tw("Liste numérotée", "Numbered list"), <NumberedListIcon className="size-5" />],
  ] as const;
  const button = "grid min-h-11 min-w-11 place-items-center rounded-md hover:bg-surface-accent-muted aria-pressed:bg-surface-accent-muted";
  const content = "break-words [&_a]:underline [&_a]:text-text-accent [&_ol]:list-decimal [&_ul]:list-disc [&_ol]:ps-6 [&_ul]:ps-6";
  if (readOnly) return <div aria-label={label} ref={editor} className={content} />;
  return <div className="overflow-hidden rounded-xl border border-border-accent">
    <div role="group" aria-label={tw("Mise en forme", "Formatting")} className="flex flex-wrap gap-1 border-b border-border-accent bg-surface-page px-2 py-1">
      {tools.map(([command, title, icon]) => <button key={command} type="button" aria-label={title} title={title}
        aria-pressed={formats.includes(command)} className={button}
        onMouseDown={e => e.preventDefault()} onClick={() => { restore(); document.execCommand(command); sync(); capture(); }}>
        <span aria-hidden="true">{icon}</span>
      </button>)}
      <span aria-hidden="true" className="mx-1 my-2 border-s border-border-accent" />
      <button type="button" aria-label={tw("Insérer un lien", "Insert link")} title={tw("Insérer un lien", "Insert link")} aria-expanded={showLink} className={button}
        onMouseDown={e => e.preventDefault()} onClick={() => { capture(); setLink(!showLink); }}><LinkIcon aria-hidden="true" className="size-5" /></button>
      {onImages && <button type="button" aria-label={tw("Ajouter des images", "Add images")} title={tw("Ajouter des images", "Add images")} className={button} onClick={onImages}>
        <PhotoIcon aria-hidden="true" className="size-5" />
      </button>}
    </div>
    {showLink && <div className="flex flex-wrap items-center gap-2 border-b border-border-accent p-2">
      <input autoFocus value={url} onChange={e => { setUrl(e.target.value); setError(false); }} inputMode="url" placeholder="adidas.com"
        aria-label={tw("Adresse du lien", "Link address")} aria-invalid={error} className="min-w-0 flex-1 rounded-lg border border-border-accent bg-transparent p-2"
        onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addLink(); } if (e.key === "Escape") { setLink(false); restore(); } }} />
      <button type="button" className="min-h-11 px-2 text-text-accent underline" onClick={addLink}>{tw("Appliquer", "Apply")}</button>
      {error && <p role="status" className="w-full text-sm">{tw("Indiquez une adresse web valide.", "Enter a valid web address.")}</p>}
    </div>}
    <div ref={editor} contentEditable role="textbox" aria-label={label} aria-multiline="true"
      data-placeholder={tw("Ex. J’aime cette référence pour ses couleurs. Ajoutez le lien et dites-moi pourquoi.", "E.g. I like the colours in this example. Add the link and tell me why.")}
      onInput={() => { sync(); capture(); }} onKeyUp={capture} onMouseUp={capture} onBlur={capture}
      onPaste={e => { e.preventDefault(); document.execCommand("insertText", false, e.clipboardData.getData("text/plain")); sync(); capture(); }}
      onDrop={e => e.preventDefault()} className={`min-h-28 p-3 empty:before:pointer-events-none empty:before:text-text-secondary empty:before:content-[attr(data-placeholder)] focus-visible:outline-offset-[-3px] ${content}`} />
  </div>;
}
