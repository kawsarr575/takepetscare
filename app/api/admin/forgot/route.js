import {createResetToken,adminConfig} from '@/lib/auth';
import {SITE} from '@/lib/posts';
import {clientIp,rateHit,tooMany,bodyTooLarge} from '@/lib/security';

/* Forgot password: emails a 1-hour reset link to the admin email.
   SMTP env: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM.
   Without SMTP (local demo) the link is logged to the server console
   and returned as demoLink outside production so it can be tested. */
export async function POST(req){
  if(bodyTooLarge(req,4096)) return Response.json({error:'Request too large.'},{status:413});
  const retry=rateHit(`forgot:${clientIp(req)}`,3,60*60*1000);
  if(retry) return tooMany(retry);
  const {email}=await req.json().catch(()=>({}));
  const token=await createResetToken(email);
  const base=process.env.SITE_URL||SITE;
  const link=token?`${base}/admin/reset?token=${token}`:null;
  let sent=false;
  if(link&&process.env.SMTP_HOST){
    try{
      const nodemailer=(await import('nodemailer')).default;
      const transport=nodemailer.createTransport({
        host:process.env.SMTP_HOST,
        port:Number(process.env.SMTP_PORT||587),
        secure:Number(process.env.SMTP_PORT)===465,
        auth:process.env.SMTP_USER?{user:process.env.SMTP_USER,pass:process.env.SMTP_PASS}:undefined,
      });
      await transport.sendMail({
        from:process.env.SMTP_FROM||process.env.SMTP_USER||'no-reply@takepetscare.com',
        to:(await adminConfig()).email,
        subject:'Take Pets Care — reset your dashboard password',
        text:`Reset your password (link valid for 1 hour):\n${link}\n\nIf you did not ask for this, ignore this email.`,
      });
      sent=true;
    }catch(e){console.error('[forgot] SMTP failed:',e.message);}
  }
  if(link&&!sent&&process.env.NODE_ENV!=='production') console.log('[forgot] Password reset link (demo, no SMTP):',link);
  /* Always the same message, so the form cannot be used to probe emails. */
  return Response.json({ok:true,sent,
    message:'If that email is the admin email, a reset link has been sent. Check your inbox.',
    ...(link&&!sent&&process.env.NODE_ENV!=='production'?{demoLink:link}:{})});
}
