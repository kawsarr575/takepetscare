import {requireAdmin} from '@/lib/auth';
const guard=async fn=>{try{await requireAdmin();return await fn();}catch(e){return Response.json({error:e.message},{status:e.status||500});}};

import {getSubscribers,saveSubscribers} from '@/lib/store';
export const GET=req=>guard(async()=>{const subs=await getSubscribers();
 if(new URL(req.url).searchParams.get('format')==='csv'){
  const csv='email,date,source\n'+subs.map(s=>[s.email,s.date,s.source||''].join(',')).join('\n');
  return new Response(csv,{headers:{'Content-Type':'text/csv','Content-Disposition':'attachment; filename=subscribers.csv'}});}
 return Response.json({subscribers:subs});});
export const DELETE=req=>guard(async()=>{const email=new URL(req.url).searchParams.get('email');
 await saveSubscribers((await getSubscribers()).filter(s=>s.email!==email));return Response.json({ok:true});});
