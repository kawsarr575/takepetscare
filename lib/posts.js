import imported from './imported.json';
export const categories=imported.categories;
export const posts=imported.posts;
export const catName=s=>categories.find(c=>c.slug===s)?.name||s;
/* A category is only shown publicly once it has at least one published
   post, so empty categories never appear as thin/empty pages. */
export const categoryHasPosts=slug=>posts.some(p=>p.cat===slug&&p.status!=='draft');
export const visibleCategories=categories.filter(c=>categoryHasPosts(c.slug));
export const PER_PAGE=6;
export const totalPagesFor=list=>Math.max(1,Math.ceil(list.length/PER_PAGE));
export const pageSlice=(list,page)=>list.slice((page-1)*PER_PAGE,page*PER_PAGE);
export const SITE='https://takepetscare.com';
export const postImage=p=>`/images/${p.slug}-v2.svg`;
export const isoDate=p=>p.iso||'2026-12-13';
