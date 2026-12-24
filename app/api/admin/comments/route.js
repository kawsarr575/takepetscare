import {requireAdmin} from '@/lib/auth';
import {getComments,deleteComment} from '@/lib/store';
const guard=async fn=>{try{await requireAdmin();return await fn();}
  catch(e){return Response.json({error:e.message},{status:e.status||500});}};

export const GET=()=>guard(async()=>Response.json({comments:await getComments()}));
export const DELETE=req=>guard(async()=>{
  const u=new URL(req.url);
  const ok=await deleteComment(u.searchParams.get('slug'),Number(u.searchParams.get('index')));
  return ok?Response.json({ok:true})
    :Response.json({error:'Comment not found.'},{status:404});
});
