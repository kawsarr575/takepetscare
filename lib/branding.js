import {promises as fs} from 'fs';
import path from 'path';
import {getSettings,saveSettings} from '@/lib/store';
import {dbQuery} from '@/lib/db';

/* Site branding (logo + favicon) chosen in the admin Settings tab.
   Uploaded files live in data/branding/ next to data/settings.json, so
   they survive deploys (deploy packages never contain data/). With no
   custom upload the built-in defaults are used: the animated logo mark
   in components/ui.js and public/favicon.svg. */

const DIR=path.join(process.cwd(),'data','branding');
export const BRANDING_KINDS={
  logo:{label:'Logo',maxBytes:2*1024*1024,
    types:{'image/png':'.png','image/jpeg':'.jpg','image/webp':'.webp','image/svg+xml':'.svg'},
    hint:'PNG, JPG, WebP or SVG, up to 2 MB.'},
  favicon:{label:'Favicon',maxBytes:512*1024,
    types:{'image/png':'.png','image/x-icon':'.ico','image/vnd.microsoft.icon':'.ico','image/svg+xml':'.svg'},
    hint:'PNG, ICO or SVG (square works best), up to 512 KB.'},
};
const EXT_TYPE={'.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp',
  '.svg':'image/svg+xml','.ico':'image/x-icon'};

/* Magic-byte checks so a renamed script cannot pass as an image.
   SVG is text, so it is checked structurally instead: it must look like
   an SVG document and must not carry scripts, event handlers,
   foreignObject, or external/data references. Uploaded SVGs are also
   served with a sandbox CSP (see the branding route). */
function svgSafe(buf){
  const s=buf.toString('utf8');
  if(!/^\s*(<\?xml[^>]*\?>\s*)?(<!DOCTYPE[^>]*>\s*)?<svg[\s>]/i.test(s)) return false;
  return !/<script|<foreignObject|\son\w+\s*=|javascript:|data:text\/html|(?:href|xlink:href)\s*=\s*["']\s*(?:https?:)?\/\//i.test(s);
}
const MAGIC={
  '.png':b=>b.subarray(0,8).equals(Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a])),
  '.jpg':b=>b[0]===0xff&&b[1]===0xd8&&b[2]===0xff,
  '.webp':b=>b.subarray(0,4).toString()==='RIFF'&&b.subarray(8,12).toString()==='WEBP',
  '.ico':b=>b[0]===0&&b[1]===0&&(b[2]===1||b[2]===2)&&b[3]===0,
  '.svg':svgSafe,
};
export function validateBrandingFile(kind,file,buf){
  const cfg=BRANDING_KINDS[kind];
  if(!cfg) return 'Unknown branding item.';
  const ext=cfg.types[file.type];
  if(!ext) return `${cfg.label} must be ${cfg.hint}`;
  if(file.size>cfg.maxBytes)
    return `${cfg.label} is too large. ${cfg.hint}`;
  if(!buf.length||!MAGIC[ext](buf))
    return 'File content does not match an allowed image type.';
  return null;
}
export function brandingExt(kind,type){return BRANDING_KINDS[kind]?.types[type];}

export async function getBranding(){
  const s=await getSettings();
  const out={};
  for(const kind of Object.keys(BRANDING_KINDS)){
    const b=s.branding?.[kind];
    const custom=!!(b&&b.file&&EXT_TYPE[path.extname(b.file)]);
    out[kind]={custom,
      /* Always the API route, never /logo.svg|/favicon.svg: cPanel
         LiteSpeed/Apache returns Forbidden for root public .svg files,
         while the route reads the default from disk and serves it. */
      url:`/api/branding/${kind}?v=${b?.updatedAt||0}`,
      updatedAt:b?.updatedAt||0};
  }
  return out;
}

/* Read the file to serve for a kind: the custom upload when present,
   otherwise the built-in default from public/. */
export async function readBrandingFile(kind){
  const s=await getSettings();
  const b=s.branding?.[kind];
  if(b?.file&&EXT_TYPE[path.extname(b.file)]){
    try{
      const rows=await dbQuery('SELECT mime,content FROM images WHERE filename=?',[path.basename(b.file)]);
      if(rows&&rows.length)return {buf:rows[0].content,type:rows[0].mime||EXT_TYPE[path.extname(b.file)],custom:true};
      const buf=await fs.readFile(path.join(DIR,path.basename(b.file)));
      return {buf,type:EXT_TYPE[path.extname(b.file)],custom:true};
    }catch{/* fall through to default */}
  }
  const def=kind==='logo'?'logo.svg':'favicon.svg';
  const buf=await fs.readFile(path.join(process.cwd(),'public',def));
  return {buf,type:EXT_TYPE[path.extname(def)],custom:false};
}

export async function saveBranding(kind,ext,buf){
  const file=`branding-${kind}${ext}`;
  const r=await dbQuery('INSERT INTO images (filename,mime,content,size) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE mime=VALUES(mime),content=VALUES(content),size=VALUES(size)',[file,EXT_TYPE[ext],buf,buf.length]);
  if(r===null)throw new Error('Database unavailable — branding not saved.');
  const s=await getSettings();
  s.branding={...(s.branding||{}),[kind]:{file,updatedAt:Date.now()}};
  await saveSettings(s);
  return getBranding();
}
export async function resetBranding(kind){
  await dbQuery("DELETE FROM images WHERE filename LIKE ?",[`branding-${kind}.%`]).catch(()=>null);
  const s=await getSettings();
  s.branding={...(s.branding||{}),[kind]:null};
  await saveSettings(s);
  return getBranding();
}
