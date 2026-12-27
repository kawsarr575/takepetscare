/* Allowlist HTML sanitizer for rich-text post content.
   Used on save (API) and on render (single post) so stored HTML can
   never inject scripts, event handlers or unsafe URLs. No dependencies. */

const ALLOWED=new Set(['p','br','strong','b','em','i','u','s','h2','h3','h4',
  'ul','ol','li','blockquote','a','img','table','thead','tbody','tfoot','tr','th','td',
  'figure','figcaption','hr','code','pre','span','div']);
const VOID=new Set(['br','img','hr']);
// Tags whose whole subtree is dropped, not just unwrapped.
const DROP=new Set(['script','style','iframe','object','embed','form','input',
  'button','textarea','select','link','meta','title','head','svg','math','video','audio','source']);

const escAttr=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;')
  .replace(/</g,'&lt;').replace(/>/g,'&gt;');
const escText=s=>String(s).replace(/&(?![a-zA-Z#][a-zA-Z0-9#]*;)/g,'&amp;')
  .replace(/</g,'&lt;').replace(/>/g,'&gt;');
const decode=s=>String(s)
  .replace(/&#x([0-9a-fA-F]+);?/g,(_,h)=>String.fromCodePoint(parseInt(h,16)))
  .replace(/&#(\d+);?/g,(_,d)=>String.fromCodePoint(+d))
  .replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&lt;/g,'<')
  .replace(/&gt;/g,'>').replace(/&amp;/g,'&');

function safeUrl(raw,{image=false}={}){
  const url=decode(raw||'').replace(/[\u0000-\u0020\u007f]/g,'').trim();
  if(!url) return '';
  if(/^(https?:\/\/|\/(?!\/)|#)/i.test(url)) return url;
  if(!image&&/^(mailto:|tel:)/i.test(url)) return url;
  if(image&&/^data:image\/(png|jpe?g|gif|webp);base64,/i.test(url)) return url;
  return '';
}

function parseAttrs(s){
  const out={};
  const re=/([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'`=<>]+)))?/g;
  let m;while((m=re.exec(s))) out[m[1].toLowerCase()]=m[2]??m[3]??m[4]??'';
  return out;
}

export const slugifyHeading=s=>decode(String(s||'').replace(/<[^>]*>/g,''))
  .toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,80)||'section';

export function sanitizeHtml(html){
  let input=String(html||'');
  // Drop dangerous subtrees first (incl. unclosed at EOF).
  input=input.replace(/<!--[\s\S]*?-->/g,'');
  for(const t of DROP){
    input=input.replace(new RegExp(`<${t}\\b[^>]*>[\\s\\S]*?</${t}\\s*>`,'gi'),'');
    input=input.replace(new RegExp(`<${t}\\b[^>]*/?>`,'gi'),'');
  }
  const out=[];const open=[];const usedIds=new Set();
  const token=/<(\/?)([a-zA-Z][a-zA-Z0-9]*)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>|([^<]+)|</g;
  let m;
  while((m=token.exec(input))){
    if(m[5]!==undefined){out.push(escText(m[5]));continue;}
    if(m[0]==='<'){out.push('&lt;');continue;}
    const closing=m[1]==='/';const tag=m[2].toLowerCase();
    if(!ALLOWED.has(tag)) continue; // unwrap unknown tags, keep their text
    if(closing){
      if(VOID.has(tag)) continue;
      const i=open.lastIndexOf(tag);
      if(i<0) continue;
      while(open.length>i) out.push(`</${open.pop()}>`);
      continue;
    }
    const attrs=parseAttrs(m[3]||'');
    let attrStr='';
    if(tag==='a'){
      const href=safeUrl(attrs.href);
      if(href) attrStr+=` href="${escAttr(href)}"`;
      if(attrs.title) attrStr+=` title="${escAttr(decode(attrs.title))}"`;
      if(/^https?:\/\//i.test(href)) attrStr+=' target="_blank" rel="noopener noreferrer"';
    }else if(tag==='img'){
      const src=safeUrl(attrs.src,{image:true});
      if(!src) continue;
      attrStr+=` src="${escAttr(src)}" alt="${escAttr(decode(attrs.alt||''))}" loading="lazy"`;
      if(attrs.title) attrStr+=` title="${escAttr(decode(attrs.title))}"`;
    }else if(tag==='td'||tag==='th'){
      for(const k of ['colspan','rowspan'])
        if(/^\d{1,2}$/.test(attrs[k]||'')) attrStr+=` ${k}="${attrs[k]}"`;
    }else if(tag==='h2'||tag==='h3'){
      // id assigned after, needs inner text; keep a valid supplied id.
      const id=(attrs.id||'').replace(/[^a-zA-Z0-9_-]/g,'');
      if(id&&!usedIds.has(id)){usedIds.add(id);attrStr+=` id="${id}"`;}
    }
    out.push(`<${tag}${attrStr}>`);
    if(!VOID.has(tag)){
      if(m[4]==='/') out.push(`</${tag}>`); else open.push(tag);
    }
  }
  while(open.length) out.push(`</${open.pop()}>`);
  // Give every h2 without an id a slug id (for the Table of Contents).
  return out.join('').replace(/<h2>([\s\S]*?)<\/h2>/g,(whole,inner)=>{
    let id=slugifyHeading(inner);let n=2;
    while(usedIds.has(id)) id=`${slugifyHeading(inner)}-${n++}`;
    usedIds.add(id);
    return `<h2 id="${id}">${inner}</h2>`;
  });
}

/** Plain text (legacy posts) -> paragraph HTML. HTML passes through sanitized. */
export function contentToHtml(content){
  const s=String(content||'').trim();
  if(!s) return '';
  if(/<\/?(p|h[2-4]|ul|ol|li|blockquote|table|figure|strong|em|a|img|br|hr|div|span)\b[^>]*>/i.test(s))
    return sanitizeHtml(s);
  return s.split(/\n{2,}/).map(p=>`<p>${escText(p.trim()).replace(/\n/g,'<br>')}</p>`).join('');
}

/** H2 headings of sanitized HTML, for the Table of Contents. */
export function htmlHeadings(html){
  const list=[];const re=/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g;let m;
  while((m=re.exec(String(html||''))))
    list.push([m[1],decode(m[2].replace(/<[^>]*>/g,'')).trim()]);
  return list.filter(([,label])=>label);
}

/* FAQ accordion: post content stores FAQs as an "FAQ" / "Frequently
   Asked Questions" H2 followed by H3 questions + answer blocks. At
   render time each Q&A becomes a native <details> accordion item
   (first one open), so every current and future post gets the same
   accessible, no-JS accordion while the text stays in the DOM. */
const FAQ_HEADING=/^(faq|frequently asked questions)$/i;
function faqSection(html){
  const re=/<h2(?:\s[^>]*)?>([\s\S]*?)<\/h2>/g;let m;
  while((m=re.exec(html))){
    const label=decode(m[1].replace(/<[^>]*>/g,'')).trim();
    if(!FAQ_HEADING.test(label)) continue;
    const start=m.index+m[0].length;
    const rest=html.slice(start);
    const next=rest.search(/<h2[\s>]/);
    const end=next<0?html.length:start+next;
    return {heading:m[0],start,end,body:html.slice(start,end)};
  }
  return null;
}
const stripTags=s=>decode(String(s||'').replace(/<[^>]*>/g,' ')).replace(/\s+/g,' ').trim();
/** FAQ question/answer pairs from sanitized HTML, for FAQPage schema. */
export function extractFaq(html){
  const sec=faqSection(String(html||''));
  if(!sec) return [];
  const pairs=[];const re=/<h3(?:\s[^>]*)?>([\s\S]*?)<\/h3>([\s\S]*?)(?=<h3[\s>]|$)/g;let m;
  while((m=re.exec(sec.body))){
    const q=stripTags(m[1]),a=stripTags(m[2]);
    if(q&&a) pairs.push({q,a});
  }
  return pairs;
}
/** Rewrite the FAQ section of sanitized HTML as an accordion. */
export function faqAccordion(html){
  const s=String(html||'');
  const sec=faqSection(s);
  if(!sec) return s;
  let first=true;
  const items=sec.body.replace(
    /<h3(?:\s[^>]*)?>([\s\S]*?)<\/h3>([\s\S]*?)(?=<h3[\s>]|$)/g,
    (whole,q,a)=>{
      const open=first?' open':'';first=false;
      return `<details class="faqItem"${open}><summary>${q.trim()}</summary>`+
        `<div class="faqAnswer">${a.trim()}</div></details>`;
    });
  if(first) return s; // heading but no Q&A pairs: leave as-is
  return s.slice(0,sec.start)+`<div class="faqAccordion">${items}</div>`+s.slice(sec.end);
}
