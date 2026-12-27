import {requireAdmin} from '@/lib/auth';
import {getPosts,savePosts,slugify} from '@/lib/store';
import {contentToHtml} from '@/lib/sanitize';

const guard=async fn=>{try{await requireAdmin();return await fn();}
  catch(e){return Response.json({error:e.message},{status:e.status||500});}};

function cleanPost(b,existing={}){
  const title=String(b.title||'').trim();
  const status=['draft','published','scheduled'].includes(b.status)?b.status:'draft';
  return {...existing,
    title,
    slug:slugify(b.slug||title),
    category:String(b.category||'health-and-wellness'),
    excerpt:String(b.excerpt||'').trim(),
    content:contentToHtml(b.content), // sanitized HTML only
    featured:String(b.featured||'').trim(),
    alt:String(b.alt||title).trim(),
    seoTitle:String(b.seoTitle||title).trim().slice(0,200),
    seoDescription:String(b.seoDescription||b.excerpt||'').trim().slice(0,400),
    /* Internal SEO planning fields: stored with the post, shown only
       in the admin editor, never rendered on public pages. */
    primaryKeyword:String(b.primaryKeyword||'').trim().slice(0,160),
    secondaryKeywords:(Array.isArray(b.secondaryKeywords)?b.secondaryKeywords
      :String(b.secondaryKeywords||'').split(','))
      .map(k=>String(k).trim().slice(0,160)).filter(Boolean).slice(0,12),
    searchIntent:String(b.searchIntent||'').trim().slice(0,300),
    researchNotes:String(b.researchNotes||'').trim().slice(0,4000),
    author:'Take Pets Care',
    status,
    publishAt:status==='scheduled'?String(b.publishAt||b.scheduledAt||'').trim():'',
    scheduledAt:status==='scheduled'?String(b.publishAt||b.scheduledAt||'').trim():'',
    date:existing.date||new Date().toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'}),
    updatedAt:new Date().toISOString()};
}

export const GET=()=>guard(async()=>Response.json({posts:await getPosts()}));

export const POST=req=>guard(async()=>{
  const body=await req.json().catch(()=>({}));
  if(!String(body.title||'').trim())
    return Response.json({error:'Title is required.'},{status:400});
  const posts=await getPosts();
  const post=cleanPost(body);
  if(posts.some(p=>p.slug===post.slug))
    return Response.json({error:'A post with this slug already exists.'},{status:409});
  posts.unshift(post);await savePosts(posts);
  return Response.json({ok:true,post});
});

export const PUT=req=>guard(async()=>{
  const body=await req.json().catch(()=>({}));
  const posts=await getPosts();
  const i=posts.findIndex(p=>p.slug===body.originalSlug);
  if(i<0) return Response.json({error:'Post not found.'},{status:404});
  const post=cleanPost(body,posts[i]);
  if(posts.some((p,j)=>j!==i&&p.slug===post.slug))
    return Response.json({error:'A post with this slug already exists.'},{status:409});
  posts[i]=post;await savePosts(posts);
  return Response.json({ok:true,post});
});

export const DELETE=req=>guard(async()=>{
  const slug=new URL(req.url).searchParams.get('slug');
  const posts=await getPosts();
  const next=posts.filter(p=>p.slug!==slug);
  if(next.length===posts.length)
    return Response.json({error:'Post not found.'},{status:404});
  await savePosts(next);
  return Response.json({ok:true});
});
