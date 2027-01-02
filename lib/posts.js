import imported from './imported.json';
import {categories as seedCategories} from './site';
import {dbQuery} from './db';
export {SITE,catName,PER_PAGE,totalPagesFor,pageSlice,postImage} from './site';
export const categories=seedCategories;

/* Posts/categories live in MySQL (posts.data / categories.data JSON).
   60s in-memory cache; falls back to lib/imported.json seed when the DB
   is unreachable or env vars are absent (local build). Server-side only. */
let cache=null,cacheAt=0,catCache=null,catCacheAt=0;
const TTL=60*1000;
const parseData=v=>{try{return typeof v==='string'?JSON.parse(v):v;}catch{return null;}};

export async function loadPosts(force=false){
  if(!force&&cache&&Date.now()-cacheAt<TTL)return cache;
  try{
    const rows=await dbQuery('SELECT data FROM posts');
    if(rows&&rows.length){
      const list=rows.map(r=>parseData(r.data)).filter(Boolean);
      if(list.length){cache=list;cacheAt=Date.now();return list;}
    }
  }catch(e){console.error('loadPosts db failed, using seed',e?.message);}
  cache=imported.posts;cacheAt=Date.now();
  return cache;
}
export function clearPostsCache(){cache=null;cacheAt=0;catCache=null;catCacheAt=0;}
export async function loadCategories(){
  if(catCache&&Date.now()-catCacheAt<TTL)return catCache;
  try{
    const rows=await dbQuery('SELECT data FROM categories');
    if(rows&&rows.length){
      const list=rows.map(r=>parseData(r.data)).filter(Boolean);
      if(list.length){catCache=list;catCacheAt=Date.now();return list;}
    }
  }catch(e){console.error('loadCategories db failed, using seed',e?.message);}
  catCache=seedCategories;catCacheAt=Date.now();
  return catCache;
}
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
const byNewest=(a,b)=>(publishTime(b)??Date.parse(b.iso||0))-(publishTime(a)??Date.parse(a.iso||0));
export async function publicPosts(now=new Date()){
  return (await loadPosts()).filter(p=>isPostPublic(p,now)).sort(byNewest);
}
export async function scheduledPosts(now=new Date()){
  return (await loadPosts()).filter(p=>isPostScheduled(p,now))
    .sort((a,b)=>publishTime(a)-publishTime(b));
}
export async function categoryHasPosts(slug,now=new Date()){
  return (await loadPosts()).some(p=>(p.cat||p.category)===slug&&isPostPublic(p,now));
}
export async function visibleCategoriesFor(now=new Date()){
  const [cats,posts]=await Promise.all([loadCategories(),loadPosts()]);
  return cats.filter(c=>posts.some(p=>(p.cat||p.category)===c.slug&&isPostPublic(p,now)));
}
export const isoDate=p=>p.iso||'2026-12-13';
