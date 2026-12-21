import { PDFDocument, StandardFonts, PDFName, PDFString, rgb } from "pdf-lib";

// Format the already resolved, published CV. No second fetch or fallback copy.
export async function cvPdf(article: HTMLElement, lang: string) {
  const pdf = await PDFDocument.create();
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const serif = await pdf.embedFont(StandardFonts.TimesRoman);
  const accent = rgb(.53,.25,.35);
  const ink = rgb(.16,.11,.12);
  const w = 595, h = 842, margin = 36;
  let page = pdf.addPage([w,h]);
  let y = h-margin;
  const clean = (s: string) => s.replace(/\s+/g," ").trim();
  const text = (el: Element | null) => clean(el?.textContent ?? "");
  const all = (el: Element, selector: string) => Array.from(el.querySelectorAll(selector));
  const room = (size: number) => {
    if (y-size < margin) {
      page = pdf.addPage([w,h]);
      y = h-margin;
    }
  };
  let reserved = 0;
  function line(value: string, font = regular, size = 10, color = ink, href = "", indent = 0) {
    const allowed = new Set(font.getCharacterSet());
    const safe = Array.from(clean(value), c => allowed.has(c.codePointAt(0)!) ? c : "?").join("");
    const width = w-2*margin-indent-reserved;
    const draw = (str: string) => {
      room(size+4);
      y -= size;
      const x = margin+indent;
      page.drawText(str,{font,size,color,x,y});
      if (/^(https?:|mailto:|tel:)/i.test(href)) {
        const annotation = pdf.context.obj({Type:"Annot",Subtype:"Link",Rect:[x,y-2,x+font.widthOfTextAtSize(str,size),y+size],
          Border:[0,0,0],A:{S:PDFName.of("URI"),URI:PDFString.of(encodeURI(href))}});
        page.node.addAnnot(pdf.context.register(annotation));
      }
      y -= 4;
    };
    let current = "";
    for (const word of safe.split(" ")) {
      const next = current ? current+" "+word : word;
      if (font.widthOfTextAtSize(next,size) <= width) { current = next; continue; }
      if (current) draw(current);
      current = "";
      for (const char of word) {
        if (font.widthOfTextAtSize(current+char,size)>width) {draw(current);current="";}
        current += char;
      }
    }
    if (current) draw(current);
  }
  const header = article.querySelector("header")!;
  pdf.setTitle(text(header.querySelector("h1"))+" · CV");
  pdf.setLanguage(lang);
  const photo = header.querySelector("img");
  if (photo) {
    try {
      await photo.decode();
      const canvas = document.createElement("canvas");
      canvas.width = 280;
      canvas.height = Math.round(canvas.width * photo.naturalHeight / photo.naturalWidth);
      canvas.getContext("2d")!.drawImage(photo, 0, 0, canvas.width, canvas.height);
      const image = await pdf.embedJpg(canvas.toDataURL("image/jpeg", .92));
      const {width,height} = image.scaleToFit(90,112);
      page.drawImage(image,{x:w-margin-width,y:h-margin-height,width,height});
      reserved = width + 16;
    } catch {
      // A missing portrait must not prevent downloading the text.
    }
  }
  line(text(header.querySelector("h1")),serif,28);
  const [role,summary] = all(header,"h1 ~ p");
  line(text(role),bold,13,accent);
  y -= 4;
  line(text(summary));
  line(all(header,"li").map(text).join("   ·   "),bold,9,accent);
  for (const contact of all(article,"header + div > *")) {
    const [label,value] = all(contact, "span > span");
    line(text(label)+"  "+text(value), regular,9,ink,contact.getAttribute("href") ?? "");
  }
  reserved = 0;
  for (const section of all(article,":scope > section")) {
    room(90);
    y -= 10;
    line(text(section.querySelector("h2")),serif,18,accent);
    for (const job of all(section,"ol > li")) {
      const bullets = all(job,"ul li");
      const measures = all(job,"dl > div");
      room(36+bullets.length*18+measures.length*14+(job.querySelector("h4") ? 54 : 0));
      y -= 6;
      line(all(job,":scope > div:first-child p").map(text).join("   ·   "),bold,9,accent);
      line(text(job.querySelector("h3")),bold,11);
      for (const bullet of bullets) line("•  "+text(bullet),regular,9.5,ink,"",5);
      line(text(job.querySelector("h4")),bold,10);
      line(text(job.querySelector("h4 + p, div:has(> dl) > p")),regular,9.5);
      for (const measure of measures) line(text(measure.querySelector("dd"))+"  "+text(measure.querySelector("dt")),bold,9,accent);
    }
    for (const entry of all(section,":scope > ul > li")) {
      room(section.classList.contains("cv-awards") ? 62 : 28);
      const copy = entry.cloneNode(true) as HTMLElement;
      copy.querySelectorAll("button").forEach(node => node.remove());
      const pieces = all(copy,":scope > *, :scope > div > p").filter(el => !el.querySelector("p")).map(text).filter(Boolean);
      line(pieces.join("   ·   "),regular,9.5,ink,entry.querySelector("a")?.href);
    }
    if (section.classList.contains("cv-skills")) {
      line(text(section.querySelector("p")),regular,9);
      for (const group of all(section,"div:has(> h3)")) {
        room(34);
        line(text(group.querySelector("h3")),bold,10,accent);
        line(all(group,"li").map(text).join(" · "),regular,9);
      }
    }
  }
  pdf.getPages().forEach((p,i) => p.drawText((i+1)+" / "+pdf.getPageCount(),{x:w-60,y:18,size:8,font:regular,color:accent}));
  return new Blob([new Uint8Array(await pdf.save())], {type:"application/pdf"});
}
