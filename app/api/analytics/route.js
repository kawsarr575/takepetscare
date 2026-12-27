
import {recordView} from '@/lib/store';
import {clientIp,rateHit,bodyTooLarge} from '@/lib/security';

/* Internal page-view beacon. Rate-limited and strictly validated so it
   cannot be abused to fill the disk or inflate arbitrary paths. */
export async function POST(req){
 if(bodyTooLarge(req,2048))return Response.json({ok:true});
 if(rateHit(`analytics:${clientIp(req)}`,120,60*1000))return Response.json({ok:true});
 const b=await req.json().catch(()=>({}));
 const p=String(b.path||'/').slice(0,200);
 if(!/^\/[A-Za-z0-9\-._~!$&'()*+,;=:@%\/]*$/.test(p)||p.startsWith('//'))return Response.json({ok:true});
 if(p.startsWith('/admin')||p.startsWith('/api'))return Response.json({ok:true});
 await recordView(p);return Response.json({ok:true});}
