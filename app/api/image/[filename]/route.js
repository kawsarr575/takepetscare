import {promises as fs} from 'fs';
import path from 'path';
import {dbQuery} from '@/lib/db';
export const dynamic='force-dynamic';
const TYPES={'.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.gif':'image/gif','.avif':'image/avif','.ico':'image/x-icon'};
export async function GET(req,{params}){
  const {filename}=await params;
  const name=path.basename(decodeURIComponent(filename||''));
  if(!name||name!==filename)return new Response('Not found',{status:404});
  try{
    const rows=await dbQuery('SELECT mime,content FROM images WHERE filename=?',[name]);
    if(rows&&rows.length){
      return new Response(rows[0].content,{headers:{
        'Content-Type':rows[0].mime||TYPES[path.extname(name)]||'application/octet-stream',
        'Cache-Control':'public, max-age=86400, immutable','X-Image-Source':'database'}});
    }
  }catch(e){console.error('image route db failed',e?.message);}
  /* Fallback only if DB down/missing: static file in public/images */
  try{
    const buf=await fs.readFile(path.join(process.cwd(),'public','images',name));
    return new Response(buf,{headers:{'Content-Type':TYPES[path.extname(name)]||'application/octet-stream',
      'Cache-Control':'public, max-age=3600','X-Image-Source':'file-fallback'}});
  }catch{return new Response('Not found',{status:404});}
}
