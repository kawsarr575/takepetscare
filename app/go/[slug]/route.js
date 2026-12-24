
import {getAffiliates,saveAffiliates} from '@/lib/store';
export async function GET(req,{params}){const {slug}=await params;const list=await getAffiliates();
 const item=list.find(x=>x.slug===slug);if(!item)return new Response('Not found',{status:404});
 item.clicks=(item.clicks||0)+1;await saveAffiliates(list);
 return Response.redirect(item.url,302);}
