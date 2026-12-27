import {requireAdmin} from '@/lib/auth';
import {getComments,deleteComment,setCommentStatus} from '@/lib/store';
const guard=async fn=>{try{await requireAdmin();return await fn();}
  catch(e){return Response.json({error:e.message},{status:e.status||500});}};

export const GET=()=>guard(async()=>Response.json({comments:await getComments()}));
/* Approve (or un-approve) a comment: {slug,index,status:'approved'|'pending'} */
export const PATCH=req=>guard(async()=>{
  const b=await req.json().catch(()=>({}));
  const status=b.status==='approved'?'approved':'pending';
  const ok=await setCommentStatus(String(b.slug||''),Number(b.index),status);
  return ok?Response.json({ok:true,status})
    :Response.json({error:'Comment not found.'},{status:404});
});
export const DELETE=req=>guard(async()=>{
  const u=new URL(req.url);
  const ok=await deleteComment(u.searchParams.get('slug'),Number(u.searchParams.get('index')));
  return ok?Response.json({ok:true})
    :Response.json({error:'Comment not found.'},{status:404});
});
