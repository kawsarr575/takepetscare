import {checkLogin,makeSession,COOKIE} from '@/lib/auth';
import {clientIp,rateLimited,rateHit,tooMany,bodyTooLarge} from '@/lib/security';

/* Brute-force brake: 5 failed attempts per IP per 15 minutes, then 429. */
export async function POST(req){
  if(bodyTooLarge(req,4096)) return Response.json({error:'Request too large.'},{status:413});
  const key=`login:${clientIp(req)}`;
  const blocked=rateLimited(key,5,15*60*1000);
  if(blocked) return tooMany(blocked);
  const {email,password}=await req.json().catch(()=>({}));
  if(!(await checkLogin(email,password))){
    rateHit(key,5,15*60*1000);
    return Response.json({error:'Wrong email or password.'},{status:401});
  }
  const res=Response.json({ok:true});
  res.headers.append('Set-Cookie',
    `${COOKIE}=${await makeSession()}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7*24*3600}`+
    (process.env.NODE_ENV==='production'?'; Secure':''));
  return res;
}
