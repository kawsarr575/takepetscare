import {resetPassword} from '@/lib/auth';
import {clientIp,rateHit,tooMany,bodyTooLarge} from '@/lib/security';
export async function POST(req){
  if(bodyTooLarge(req,4096)) return Response.json({error:'Request too large.'},{status:413});
  const retry=rateHit(`reset:${clientIp(req)}`,5,15*60*1000);
  if(retry) return tooMany(retry);
  const {token,password}=await req.json().catch(()=>({}));
  if(!password||String(password).length<12)
    return Response.json({error:'Password must be at least 12 characters.'},{status:400});
  if(!(await resetPassword(token,password)))
    return Response.json({error:'This reset link is invalid or expired. Ask for a new one.'},{status:400});
  return Response.json({ok:true});
}
