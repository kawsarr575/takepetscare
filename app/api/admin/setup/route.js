import {performSetup,setupStatus} from '@/lib/auth';
import {clientIp,rateHit,tooMany,bodyTooLarge} from '@/lib/security';

/* One-time admin setup. POST only works while no admin is configured
   AND the request carries the SETUP_TOKEN env value (>=32 chars,
   timing-safe compared in lib/auth). The moment setup succeeds this
   endpoint is permanently closed, even if SETUP_TOKEN stays set —
   remove SETUP_TOKEN from the environment after setup anyway.
   GET returns booleans only ({configured, setupEnabled}), no secrets.
   CSRF origin check is applied by middleware like every /api route. */
export const dynamic='force-dynamic';

export async function GET(){
  return Response.json(await setupStatus(),
    {headers:{'Cache-Control':'no-store'}});
}

export async function POST(req){
  if(bodyTooLarge(req,4096)) return Response.json({error:'Request too large.'},{status:413});
  const retry=rateHit(`setup:${clientIp(req)}`,5,15*60*1000);
  if(retry) return tooMany(retry);
  const {email,password,token}=await req.json().catch(()=>({}));
  const result=await performSetup({email,password,token});
  if(!result.ok)
    return Response.json({error:result.error},{status:result.status||400});
  return Response.json({ok:true});
}
