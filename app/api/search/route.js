import {publicPosts,catName} from '@/lib/posts';
import {clientIp,rateHit,tooMany} from '@/lib/security';

export const dynamic='force-dynamic';

/* Header search runs server-side so scheduled posts and internal
   keyword/research fields never reach the browser. */
export async function GET(req){
  const retry=rateHit(`search:${clientIp(req)}`,60,60*1000);
  if(retry) return tooMany(retry);
  const q=(new URL(req.url).searchParams.get('q')||'').trim().toLowerCase().slice(0,80);
  if(q.length<2) return Response.json({results:[]});
  const results=(await publicPosts())
    .filter(p=>(p.title+' '+p.excerpt+' '+catName(p.cat)).toLowerCase().includes(q))
    .slice(0,6)
    .map(p=>({slug:p.slug,title:p.title,emoji:p.emoji,read:p.read,category:catName(p.cat)}));
  return Response.json({results},{headers:{'Cache-Control':'no-store'}});
}
