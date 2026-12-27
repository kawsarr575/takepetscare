import {requireAdmin} from '@/lib/auth';
const guard=async fn=>{try{await requireAdmin();return await fn();}catch(e){return Response.json({error:e.message},{status:e.status||500});}};

import {getSettings,saveSettings} from '@/lib/store';
const mask=s=>({...s,newsletter:{...s.newsletter,apiKey:s.newsletter.apiKey?'••••••••':'',smtpPass:s.newsletter.smtpPass?'••••••••':''}});
export const GET=()=>guard(async()=>Response.json({settings:mask(await getSettings())}));
export const PUT=req=>guard(async()=>{const b=await req.json().catch(()=>({}));const cur=await getSettings();
 const n={...cur.newsletter,...(b.newsletter||{})};
 if(n.apiKey==='••••••••')n.apiKey=cur.newsletter.apiKey;
 if(n.smtpPass==='••••••••')n.smtpPass=cur.newsletter.smtpPass;
 /* Branding is managed by /api/admin/branding; preserve it here. */
 const next={newsletter:n,branding:cur.branding,adsense:{...cur.adsense,...(b.adsense||{}),placements:{...cur.adsense.placements,...(b.adsense?.placements||{})}}};
 await saveSettings(next);return Response.json({ok:true,settings:mask(next)});});
