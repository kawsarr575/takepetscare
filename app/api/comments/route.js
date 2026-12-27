import {promises as fs} from 'fs';
import path from 'path';
import {publicPosts} from '@/lib/posts';
import {clientIp,rateHit,tooMany,bodyTooLarge} from '@/lib/security';

/* Comments are moderated: every new comment is stored as "pending" and is
   NOT shown publicly until the admin approves it in the dashboard.
   Anti-spam layers: honeypot field, minimum fill time, per-IP rate limit,
   link limit, duplicate drop, strict length caps, HTML stripped. */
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
  const approved=(all[slug]||[]).filter(c=>c.status==='approved')
    .map(({name,text,date})=>({name,text,date}));
  return Response.json({comments:approved});
}

export async function POST(req){
  if(bodyTooLarge(req)) return Response.json({error:'Request too large.'},{status:413});
  const retry=rateHit(`comment:${clientIp(req)}`,5,10*60*1000);
  if(retry) return tooMany(retry);
  let body;
  try{ body=await req.json(); }catch{ return Response.json({error:'Invalid request'},{status:400}); }
  const slug=clean(body.slug,120);
  const name=clean(body.name,60);
  const text=clean(body.text,1000);
  if(!publicPosts().some(p=>p.slug===slug)) return Response.json({error:'Unknown post'},{status:404});
  /* Honeypot filled or submitted impossibly fast = bot. Pretend success,
     store nothing. Same response shape as a real pending comment. */
  if(body.website || (body.elapsed!=null && body.elapsed<2000)){
    return Response.json({ok:true,pending:true});
  }
  if(name.length<2) return Response.json({error:'Please enter your name.'},{status:400});
  if(/https?:|www\./i.test(name)) return Response.json({error:'Please enter your name.'},{status:400});
  if(text.length<3) return Response.json({error:'Please write a comment.'},{status:400});
  if((text.match(/https?:\/\/|www\./gi)||[]).length>1)
    return Response.json({error:'Comments with multiple links are held as spam.'},{status:400});
  const all=await readAll();
  const list=all[slug]||[];
  /* Exact duplicate (same name + text) already stored: drop silently. */
  if(list.some(c=>c.name===name&&c.text===text)) return Response.json({ok:true,pending:true});
  const comment={name,text,date:new Date().toISOString(),status:'pending'};
  all[slug]=[...list,comment].slice(-500);
  await writeAll(all);
  return Response.json({ok:true,pending:true});
}
