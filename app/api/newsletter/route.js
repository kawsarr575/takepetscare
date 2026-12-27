
import {getSettings,getSubscribers,saveSubscribers} from '@/lib/store';
import {clientIp,rateHit,tooMany,bodyTooLarge} from '@/lib/security';

export async function POST(req){
 if(bodyTooLarge(req))return Response.json({error:'Request too large.'},{status:413});
 const retry=rateHit(`newsletter:${clientIp(req)}`,5,10*60*1000);
 if(retry)return tooMany(retry);
 const b=await req.json().catch(()=>({}));
 /* Honeypot filled or impossibly fast = bot: pretend success, store nothing. */
 if(b.website||(b.elapsed!=null&&b.elapsed<1500))return Response.json({ok:true});
 const email=String(b.email||'').trim().toLowerCase().slice(0,254);
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))return Response.json({error:'Enter a valid email.'},{status:400});
 const source=String(b.source||'website').replace(/<[^>]*>/g,'').slice(0,40)||'website';
 const subs=await getSubscribers();
 if(!subs.some(s=>s.email===email)){
  if(subs.length>=20000)return Response.json({ok:true});
  subs.unshift({email,date:new Date().toISOString(),source});await saveSubscribers(subs);}
 const s=(await getSettings()).newsletter;let synced='stored';
 try{
  if(s.provider==='mailchimp'&&s.apiKey&&s.listId){
   const dc=String(s.apiKey.split('-').pop()||'');
   if(/^[a-z]{2}\d{1,2}$/i.test(dc)&&/^[A-Za-z0-9_-]+$/.test(s.listId)){
    const r=await fetch(`https://${dc}.api.mailchimp.com/3.0/lists/${s.listId}/members`,{method:'POST',
     headers:{Authorization:'Basic '+Buffer.from('any:'+s.apiKey).toString('base64'),'Content-Type':'application/json'},
     body:JSON.stringify({email_address:email,status:'subscribed'})});synced=r.ok?'mailchimp':'mailchimp-failed';}}
  else if(s.provider==='mailpoet'&&s.siteUrl&&/^https:\/\//i.test(s.siteUrl)){
   const r=await fetch(s.siteUrl.replace(/\/$/,'')+'/?mailpoet_router&endpoint=subscribers&action=subscribe',
    {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email})});synced=r.ok?'mailpoet':'mailpoet-failed';}
  else if(s.provider==='gmail'&&s.smtpPass){const nm=(await import('nodemailer')).default;
   const t=nm.createTransport({host:s.smtpHost||'smtp.gmail.com',port:+s.smtpPort||587,secure:false,auth:{user:s.smtpUser,pass:s.smtpPass}});
   await t.sendMail({from:s.fromEmail||s.smtpUser,to:s.fromEmail||s.smtpUser,subject:'New newsletter subscriber',text:email});synced='gmail';}
 }catch{synced='sync-failed';}
 return Response.json({ok:true,synced});}
