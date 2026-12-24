
import {getSettings,getSubscribers,saveSubscribers} from '@/lib/store';
export async function POST(req){const b=await req.json().catch(()=>({}));
 const email=String(b.email||'').trim().toLowerCase();
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return Response.json({error:'Enter a valid email.'},{status:400});
 if(b.website)return Response.json({ok:true}); // honeypot
 const subs=await getSubscribers();
 if(!subs.some(s=>s.email===email)){subs.unshift({email,date:new Date().toISOString(),source:b.source||'website'});await saveSubscribers(subs);}
 const s=(await getSettings()).newsletter;let synced='stored';
 try{
  if(s.provider==='mailchimp'&&s.apiKey&&s.listId){const dc=s.apiKey.split('-').pop();
   const r=await fetch(`https://${dc}.api.mailchimp.com/3.0/lists/${s.listId}/members`,{method:'POST',
    headers:{Authorization:'Basic '+Buffer.from('any:'+s.apiKey).toString('base64'),'Content-Type':'application/json'},
    body:JSON.stringify({email_address:email,status:'subscribed'})});synced=r.ok?'mailchimp':'mailchimp-failed';}
  else if(s.provider==='mailpoet'&&s.siteUrl){const r=await fetch(s.siteUrl.replace(/\/$/,'')+'/?mailpoet_router&endpoint=subscribers&action=subscribe',
    {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email})});synced=r.ok?'mailpoet':'mailpoet-failed';}
  else if(s.provider==='gmail'&&s.smtpPass){const nm=(await import('nodemailer')).default;
   const t=nm.createTransport({host:s.smtpHost||'smtp.gmail.com',port:+s.smtpPort||587,secure:false,auth:{user:s.smtpUser,pass:s.smtpPass}});
   await t.sendMail({from:s.fromEmail||s.smtpUser,to:s.fromEmail||s.smtpUser,subject:'New newsletter subscriber',text:email});synced='gmail';}
 }catch{synced='sync-failed';}
 return Response.json({ok:true,synced});}
