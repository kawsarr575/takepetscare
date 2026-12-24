
import {recordView} from '@/lib/store';
export async function POST(req){const b=await req.json().catch(()=>({}));
 const p=String(b.path||'/').slice(0,200);if(p.startsWith('/admin')||p.startsWith('/api'))return Response.json({ok:true});
 await recordView(p);return Response.json({ok:true});}
