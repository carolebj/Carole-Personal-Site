import { PDFDocument, StandardFonts, PDFName, PDFString, rgb, type PDFFont } from "pdf-lib";

// All coordinates are in A4 points, measured from the top of the current block.
export async function cvPdf(article: HTMLElement, lang: string) {
  const pdf = await PDFDocument.create();
  const body = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const serif = await pdf.embedFont(StandardFonts.TimesRoman);
  const rose = rgb(.52,.23,.33), ink = rgb(.14,.1,.12), muted = rgb(.33,.27,.28);
  const tint = rgb(.985,.932,.947), rule = rgb(.88,.81,.83);
  const W = 595, H = 842, left = 32, width = W - 2*left, bottom = H-30;
  const supported = new Set(body.getCharacterSet());
  const clean = (s: string) => Array.from(s.replace(/\s+/g," ").trim(),
    c => supported.has(c.codePointAt(0)!) ? c : "?").join("");
  const text = (el: Element | null) => clean(el?.textContent ?? "");
  const all = (el: Element, selector: string) => Array.from(el.querySelectorAll(selector));
  const header = article.querySelector("header")!;
  const name = text(header.querySelector("h1"));
  pdf.setTitle(name+" · CV");
  pdf.setLanguage(lang);
  let page = pdf.addPage([W,H]);
  let top = 29;
  type Paint = (y: number) => void;
  let queue: {at: number; paint: Paint}[] = [];
  let y = 0;
  function nextPage() {
    page = pdf.addPage([W,H]);
    top = 28;
  }
  // Measure before drawing so a job, including its results, stays together.
  function flush(gap = 0) {
    if (top+y > bottom && top > 29) nextPage();
    let offset = 0;
    for (const item of queue) {
      if (top+item.at-offset > bottom) {
        nextPage();
        offset = item.at;
      }
      item.paint(H-top+offset);
    }
    top += y+gap-offset;
    queue = [];
    y = 0;
  }
  function label(s: string, x: number, at: number, size=10, font=body, color=ink, href="") {
    queue.push({at:at+size,paint:origin => {
      const baseline = origin-at-size;
      page.drawText(s,{x:left+x,y:baseline,font,size,color});
      if (/^(https?:|mailto:|tel:)/i.test(href)) {
        const annotation = pdf.context.obj({Type:"Annot",Subtype:"Link",
          Rect:[left+x,baseline-2,left+x+font.widthOfTextAtSize(s,size),baseline+size],
          Border:[0,0,0],A:{S:PDFName.of("URI"),URI:PDFString.of(encodeURI(href))}});
        page.node.addAnnot(pdf.context.register(annotation));
      }
    }});
  }
  function pill(x:number, at:number, w:number, h:number) {
    queue.push({at:at+h, paint:origin=>{
      const r=h/2;
      for (const cx of [x+r,x+w-r]) page.drawCircle({x:left+cx,y:origin-at-r,size:r,color:tint});
      page.drawRectangle({x:left+x+r,y:origin-at-h,width:w-h,height:h,color:tint});
    }});
  }
  function wrap(s:string, max:number, size:number, font:PDFFont=body) {
    const lines:string[]=[];
    let line="";
    for (const word of s.split(" ")) {
      const next = line ? line+" "+word : word;
      if (font.widthOfTextAtSize(next,size)<=max) { line=next; continue; }
      if (line) lines.push(line);
      line="";
      for (const c of word) {
        if (font.widthOfTextAtSize(line+c,size)>max) { lines.push(line); line=""; }
        line+=c;
      }
    }
    if (line) lines.push(line);
    return lines;
  }
  function para(s:string, size=10.5, font=body, color=ink, x=0, max=width-x, href="") {
    for (const line of wrap(s,max,size,font)) {
      label(line,x,y,size,font,color,href);
      y+=size+2.5;
    }
  }
  function chips(items:string[], x=0, max=width, size=9) {
    let pos=x;
    for (const item of items) {
      for(const line of wrap(item,max-x-15,size)) {
        const w = Math.max(18,body.widthOfTextAtSize(line,size)+14);
        if (pos>x && pos+w>max) {y+=size+10;pos=x;}
        pill(pos,y,w,size+7);
        label(line,pos+7,y+2,size,body,rose);
        pos+=w+4;
      }
    }
    y+=size+10;
  }
  const photo=header.querySelector("img");
  if (photo) {
    try {
      await photo.decode();
      const canvas=document.createElement("canvas");
      canvas.width=300;
      canvas.height=Math.round(300*photo.naturalHeight/photo.naturalWidth);
      canvas.getContext("2d")!.drawImage(photo,0,0,canvas.width,canvas.height);
      const portrait=await pdf.embedJpg(canvas.toDataURL("image/jpeg",.93));
      const dims=portrait.scaleToFit(87,111);
      page.drawImage(portrait,{x:W-left-dims.width,y:H-top-dims.height,...dims});
    } catch { /* An unavailable portrait must not block the download. */ }
  }
  const [role,summary]=all(header,"h1 ~ p");
  para(name,31,serif,ink,0,width-100);
  para(text(role),13,bold,rose,0,width-100);
  y+=4;
  para(text(summary),10.5,body,muted,0,width-100);
  y+=6;
  chips(all(header,"li").map(text),0,width-100,9.5);
  y=Math.max(116,y)+5;
  let cursor=0;
  for (const contact of all(article,"header + div > *")) {
    const [kind,value]=all(contact,"span > span").map(text);
    const w=Math.max(bold.widthOfTextAtSize(kind,8),body.widthOfTextAtSize(value,10));
    if(cursor+w>width && cursor) {y+=27;cursor=0;}
    label(kind,cursor,y,8,bold,rose);
    const start=y;
    y+=10;
    para(value,10,body,ink,cursor,width-cursor,contact.getAttribute("href") ?? "");
    cursor+=w+24;
    if (y-start>24) {cursor=0;y+=4;} else y=start;
  }
  y+=25;
  flush(7);
  for(const section of all(article,":scope > section")) {
    const title=text(section.querySelector("h2"));
    label(title,0,0,19,serif);
    const start=serif.widthOfTextAtSize(title,19)+12;
    queue.push({at:13,paint:o=>page.drawLine({start:{x:left+start,y:o-13},end:{x:W-left,y:o-13},thickness:.65,color:rule})});
    y=26;
    for(const job of all(section,"ol > li")) {
      const [org,date]=all(job,":scope > div:first-child p").map(text);
      const dateWidth=body.widthOfTextAtSize(date,9.5);
      if(dateWidth<width/2) {
        label(date,width-dateWidth,y+1,9.5,body,muted);
        para(org,11,bold,rose,0,width-dateWidth-10);
      } else {para(org,11,bold,rose);para(date,9.5,body,muted);}
      para(text(job.querySelector("h3")),12,bold);
      y+=2;
      for(const bullet of all(job,"ul li")) {
        label("•",1,y,10,bold,rose);
        para(text(bullet),10.5,body,ink,11);
        y+=1;
      }
      const campaign=text(job.querySelector("h4"));
      if(campaign) {y+=3;para(campaign,10,bold,rose);}
      para(text(job.querySelector("div:has(> dl) > p")),10,body,muted);
      const metrics=all(job,"dl > div");
      for(let i=0;i<metrics.length;i+=3) {
        y+=4;
        const row=metrics.slice(i,i+3);
        const col=width/row.length;
        const at=y;
        let end=y;
        row.forEach((item,n)=>{
          y=at;
          const value=text(item.querySelector("dd"));
          const valueWidth=bold.widthOfTextAtSize(value,13)+10;
          if(valueWidth<col*.55) {
            label(value,n*col,at,13,bold,rose);
            y+=2;
            para(text(item.querySelector("dt")),9,body,muted,n*col+valueWidth,col-valueWidth-6);
          } else {
            para(value,12,bold,rose,n*col,col-6);
            para(text(item.querySelector("dt")),9,body,muted,n*col,col-6);
          }
          end=Math.max(end,y,at+16);
        });
        y=end;
      }
      flush(7);
    }
    for(const entry of all(section,":scope > ul > li")) {
      const copy=entry.cloneNode(true) as HTMLElement;
      copy.querySelectorAll("button").forEach(node=>node.remove());
      const [first,...rest]=all(copy,":scope > *, :scope > div > p").filter(el=>!el.querySelector("p")).map(text);
      const col=section.classList.contains("cv-volunteering") ? 170 : 38;
      const at=y;
      para(first,9.5,bold,rose,0,col-6,entry.querySelector("a")?.href);
      const end=y;
      y=at;
      para(rest.filter(Boolean).join("  ·  "),10,body,ink,col);
      y=Math.max(end,y);
      flush(2);
    }
    if(section.classList.contains("cv-skills")) {
      para(text(section.querySelector("p")),9.5,body,muted);
      y+=4;
      for(const group of all(section,"div:has(> h3)")) {
        const at=y;
        para(text(group.querySelector("h3")),9.5,bold,rose,0,116);
        const end=y;
        y=at;
        chips(all(group,"li").map(text),121,width,8.8);
        y=Math.max(end,y);
        flush(2);
      }
    }
    flush(3);
  }
  pdf.getPages().forEach((p,i)=>{
    p.drawText(name,{x:left,y:16,size:8,font:bold,color:rose});
    p.drawText((i+1)+" / "+pdf.getPageCount(),{x:W-left-23,y:16,size:8,font:body,color:muted});
  });
  return new Blob([new Uint8Array(await pdf.save())],{type:"application/pdf"});
}
