import {requireAdmin} from '@/lib/auth';
const guard=async fn=>{try{await requireAdmin();return await fn();}catch(e){return Response.json({error:e.message},{status:e.status||500});}};

import {getAffiliates,saveAffiliates,slugify} from '@/lib/store';
export const GET=()=>guard(async()=>Response.json({affiliates:await getAffiliates()}));
export const POST=req=>guard(async()=>{const b=await req.json().catch(()=>({}));
 if(!b.name||!b.url)return Response.json({error:'Name and URL required.'},{status:400});
 if(!/^https?:\/\/[^\s]+$/i.test(String(b.url).trim()))return Response.json({error:'URL must start with http:// or https://'},{status:400});
 const list=await getAffiliates();const item={name:String(b.name),slug:slugify(b.slug||b.name),url:String(b.url),network:String(b.network||''),clicks:0};
 if(list.some(x=>x.slug===item.slug))return Response.json({error:'Slug exists.'},{status:409});
 list.unshift(item);await saveAffiliates(list);return Response.json({ok:true,item});});
export const DELETE=req=>guard(async()=>{const slug=new URL(req.url).searchParams.get('slug');
 await saveAffiliates((await getAffiliates()).filter(x=>x.slug!==slug));return Response.json({ok:true});});
