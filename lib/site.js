/* Client-safe site constants. This file must never import post data:
   future/scheduled posts and internal keyword/research fields stay
   server-side and out of browser JavaScript bundles. */
import categories from './categories.json';
export {categories};
export const SITE='https://takepetscare.com';
export const catName=s=>categories.find(c=>c.slug===s)?.name||s;
export const PER_PAGE=6;
export const totalPagesFor=list=>Math.max(1,Math.ceil(list.length/PER_PAGE));
export const pageSlice=(list,page)=>list.slice((page-1)*PER_PAGE,page*PER_PAGE);
export const postImage=p=>`/api/image/${p.slug}.svg`;
/* Slim public card props: safe to serialize to client components. */
export const slimPost=x=>({slug:x.slug,title:x.title,cat:x.cat,excerpt:x.excerpt,
  date:x.date,read:x.read,emoji:x.emoji,alt:x.alt});
