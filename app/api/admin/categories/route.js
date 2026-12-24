import {requireAdmin} from '@/lib/auth';
import {getCategories,saveCategories,getPosts,slugify} from '@/lib/store';
const guard=async fn=>{try{await requireAdmin();return await fn();}
  catch(e){return Response.json({error:e.message},{status:e.status||500});}};

export const GET=()=>guard(async()=>Response.json({categories:await getCategories()}));

export const POST=req=>guard(async()=>{
  const b=await req.json().catch(()=>({}));
  const name=String(b.name||'').trim();
  if(!name) return Response.json({error:'Name is required.'},{status:400});
  const cats=await getCategories();
  const cat={slug:slugify(b.slug||name),name,desc:String(b.desc||'').trim()};
  if(cats.some(c=>c.slug===cat.slug))
    return Response.json({error:'Category already exists.'},{status:409});
  cats.push(cat);await saveCategories(cats);
  return Response.json({ok:true,category:cat});
});

export const DELETE=req=>guard(async()=>{
  const slug=new URL(req.url).searchParams.get('slug');
  const posts=await getPosts();
  if(posts.some(p=>p.category===slug))
    return Response.json({error:'Posts still use this category. Move them first.'},{status:409});
  const cats=await getCategories();
  await saveCategories(cats.filter(c=>c.slug!==slug));
  return Response.json({ok:true});
});
