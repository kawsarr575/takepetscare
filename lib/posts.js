import imported from './imported.json';
import {categories} from './site';
export {categories,SITE,catName,PER_PAGE,totalPagesFor,pageSlice,postImage} from './site';

/* All posts, including scheduled future posts. Server-side only:
   never import this file from a client component. */
export const posts=imported.posts;

/* publishAt is the canonical scheduled-publish timestamp (ISO, UTC).
   scheduledAt is kept as an alias for the admin editor/store. */
export const publishTime=p=>{
  const raw=p?.publishAt||p?.scheduledAt||'';
  const t=raw?Date.parse(raw):NaN;
  return Number.isNaN(t)?null:t;
};
export const isPostPublic=(p,now=new Date())=>{
  if(!p||p.status==='draft')return false;
  const t=publishTime(p);
  if(p.status==='scheduled'&&t===null)return false;
  return t===null||t<=now.getTime();
};
export const isPostScheduled=(p,now=new Date())=>{
  const t=publishTime(p);
  return !!p&&p.status!=='draft'&&t!==null&&t>now.getTime();
};
/* Public posts, newest first. Listing pages revalidate every minute,
   so a scheduled post appears on its own once publishAt passes. */
export const publicPosts=(now=new Date())=>posts
  .filter(p=>isPostPublic(p,now))
  .sort((a,b)=>(publishTime(b)??Date.parse(b.iso||0))-(publishTime(a)??Date.parse(a.iso||0)));
export const scheduledPosts=(now=new Date())=>posts
  .filter(p=>isPostScheduled(p,now))
  .sort((a,b)=>publishTime(a)-publishTime(b));

/* A category is only shown publicly once it has at least one public
   post, so empty/future-only categories never appear. */
export const categoryHasPosts=(slug,now=new Date())=>
  posts.some(p=>p.cat===slug&&isPostPublic(p,now));
export const visibleCategoriesFor=(now=new Date())=>
  categories.filter(c=>categoryHasPosts(c.slug,now));
export const visibleCategories=visibleCategoriesFor();
export const isoDate=p=>p.iso||'2026-12-13';
