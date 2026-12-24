import {requireAdmin} from '@/lib/auth';
const guard=async fn=>{try{await requireAdmin();return await fn();}catch(e){return Response.json({error:e.message},{status:e.status||500});}};

import {getPosts,getCategories,getComments,getSubscribers,getAffiliates,getSettings} from '@/lib/store';
export const GET=()=>guard(async()=>{const s=await getSettings();
 const data={exportedAt:new Date().toISOString(),posts:await getPosts(),categories:await getCategories(),
  comments:await getComments(),subscribers:await getSubscribers(),affiliates:await getAffiliates(),
  settings:{...s,newsletter:{...s.newsletter,apiKey:'',smtpPass:''}}};
 return new Response(JSON.stringify(data,null,2),{headers:{'Content-Type':'application/json',
  'Content-Disposition':'attachment; filename=takepetscare-backup.json'}});});
