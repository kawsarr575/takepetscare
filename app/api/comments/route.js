import {promises as fs} from 'fs';
import path from 'path';
import {posts} from '@/lib/posts';

/* Demo comment store: JSON file on disk.
   TODO (dashboard/DB step): move to MySQL table + moderation queue.
   Spam protection: honeypot field ("website") + too-fast submit + link limit. */
const FILE=path.join(process.cwd(),'data','comments.json');

async function readAll(){
  try{ return JSON.parse(await fs.readFile(FILE,'utf8')); }
  catch{ return {}; }
}
async function writeAll(data){
  await fs.mkdir(path.dirname(FILE),{recursive:true});
  await fs.writeFile(FILE,JSON.stringify(data,null,2));
}
const clean=(s,max)=>String(s||'').replace(/<[^>]*>/g,'').trim().slice(0,max);

export async function GET(req){
  const slug=new URL(req.url).searchParams.get('slug')||'';
  const all=await readAll();
  return Response.json({comments:all[slug]||[]});
}

export async function POST(req){
  let body;
  try{ body=await req.json(); }catch{ return Response.json({error:'Invalid request'},{status:400}); }
  const slug=clean(body.slug,120);
  const name=clean(body.name,60);
  const text=clean(body.text,1000);
  if(!posts.some(p=>p.slug===slug)) return Response.json({error:'Unknown post'},{status:404});
  /* Honeypot filled or submitted impossibly fast = bot. Pretend success, store nothing. */
  if(body.website || (body.elapsed!=null && body.elapsed<2000)){
    return Response.json({ok:true,comment:{name,text,date:new Date().toISOString()}});
  }
  if(name.length<2) return Response.json({error:'Please enter your name.'},{status:400});
  if(text.length<3) return Response.json({error:'Please write a comment.'},{status:400});
  if((text.match(/https?:\/\//g)||[]).length>1)
    return Response.json({error:'Comments with multiple links are held as spam.'},{status:400});
  const comment={name,text,date:new Date().toISOString()};
  const all=await readAll();
  all[slug]=[...(all[slug]||[]),comment].slice(-200);
  await writeAll(all);
  return Response.json({ok:true,comment});
}
