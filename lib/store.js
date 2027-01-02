import {promises as fs} from 'fs';
import path from 'path';
import imported from './imported.json';
import {categories as seedCats,postImage} from '@/lib/site';
import {loadPosts,loadCategories,clearPostsCache} from '@/lib/posts';
import {dbQuery} from '@/lib/db';
import {contentToHtml} from '@/lib/sanitize';

/* MySQL is the primary store for everything (posts, categories,
   settings, comments, subscribers, affiliates, analytics).
   JSON files in data/ are read-only fallback if the DB is down. */
const DATA=path.join(process.cwd(),'data');
async function readJson(file,fallback){
  try{return JSON.parse(await fs.readFile(file,'utf8'));}catch{return fallback;}
}
const parseData=v=>{try{return typeof v==='string'?JSON.parse(v):v;}catch{return null;}};

/* Unified post shape: public fields (cat, iso, read, emoji) and admin
   fields (category, featured, keyword fields) kept in sync so admin
   created/edited posts appear publicly straight from the DB. */
export function normalizePost(p,prev={}){
  const publishAt=p.publishAt||p.scheduledAt||prev.publishAt||'';
  const cat=p.cat||p.category||prev.cat||prev.category||'pet-care-tips';
  const iso=p.iso||prev.iso||(publishAt?publishAt.slice(0,10):new Date().toISOString().slice(0,10));
  const date=p.date||prev.date||new Date(iso+'T00:00:00Z').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'});
  return {...prev,...p,
    slug:p.slug,title:p.title,cat,category:cat,cats:p.cats||prev.cats||[cat],
    excerpt:p.excerpt||prev.excerpt||'',
    content:p.content||prev.content||contentToHtml((p.body||prev.body||[]).join('\n\n')),
    featured:p.featured||prev.featured||postImage(p),
    image:p.image||prev.image||postImage(p),
    alt:p.alt||prev.alt||p.title,author:p.author||prev.author||'Take Pets Care',
    seoTitle:p.seoTitle||prev.seoTitle||p.title,
    seoDescription:p.seoDescription||prev.seoDescription||p.excerpt||'',
    primaryKeyword:p.primaryKeyword??prev.primaryKeyword??'',
    secondaryKeywords:Array.isArray(p.secondaryKeywords)?p.secondaryKeywords:(prev.secondaryKeywords||[]),
    searchIntent:p.searchIntent??prev.searchIntent??'',
    researchNotes:p.researchNotes??prev.researchNotes??'',
    status:p.status||prev.status||'published',
    publishAt,scheduledAt:publishAt,iso,date,
    modified:new Date().toISOString().slice(0,10),
    read:p.read||prev.read||'5 min read',emoji:p.emoji||prev.emoji||'🐾',
    tags:p.tags||prev.tags||[],updatedAt:new Date().toISOString()};
}
export async function getPosts(){
  const list=await loadPosts(true);
  return list.map(p=>normalizePost(p,p));
}
export async function savePosts(list){
  const prev=await loadPosts(true).catch(()=>[]);
  const prevBySlug=new Map(prev.map(p=>[p.slug,p]));
  const normalized=list.map(p=>normalizePost(p,prevBySlug.get(p.slug)||{}));
  const slugs=normalized.map(p=>p.slug);
  let ok=false;
  try{
    for(const p of normalized){
      const pub=p.publishAt?new Date(p.publishAt):null;
      const r=await dbQuery(
        `INSERT INTO posts (slug,title,category,excerpt,content,status,publish_at,iso_date,data)
         VALUES (?,?,?,?,?,?,?,?,?)
         ON DUPLICATE KEY UPDATE title=VALUES(title),category=VALUES(category),
           excerpt=VALUES(excerpt),content=VALUES(content),status=VALUES(status),
           publish_at=VALUES(publish_at),iso_date=VALUES(iso_date),data=VALUES(data)`,
        [p.slug,p.title,p.cat,p.excerpt,p.content,p.status,
         pub&&!Number.isNaN(pub.getTime())?pub.toISOString().slice(0,19).replace('T',' '):null,
         p.iso,JSON.stringify(p)]);
      if(r===null)throw new Error('db unavailable');
    }
    if(slugs.length)
      await dbQuery(`DELETE FROM posts WHERE slug NOT IN (${slugs.map(()=>'?').join(',')})`,slugs);
    ok=true;
  }catch(e){console.error('savePosts db failed',e?.message);}
  clearPostsCache();
  if(!ok)throw new Error('Database unavailable — post not saved.');
  return normalized;
}
export async function getCategories(){return loadCategories();}
export async function saveCategories(list){
  let ok=false;
  try{
    for(const c of list){
      const r=await dbQuery(
        `INSERT INTO categories (slug,name,data) VALUES (?,?,?)
         ON DUPLICATE KEY UPDATE name=VALUES(name),data=VALUES(data)`,
        [c.slug,c.name,JSON.stringify(c)]);
      if(r===null)throw new Error('db unavailable');
    }
    if(list.length)
      await dbQuery(`DELETE FROM categories WHERE slug NOT IN (${list.map(()=>'?').join(',')})`,list.map(c=>c.slug));
    ok=true;
  }catch(e){console.error('saveCategories db failed',e?.message);}
  clearPostsCache();
  if(!ok)throw new Error('Database unavailable — categories not saved.');
}
/* Generic key-value JSON in settings table */
async function kvGet(key,file,fallback){
  try{
    const rows=await dbQuery('SELECT v FROM settings WHERE k=?',[key]);
    if(rows&&rows.length)return parseData(rows[0].v)??fallback;
    if(rows)return readJson(path.join(DATA,file),fallback);
  }catch(e){console.error('kvGet',key,e?.message);}
  return readJson(path.join(DATA,file),fallback);
}
async function kvSet(key,value){
  const r=await dbQuery(
    'INSERT INTO settings (k,v) VALUES (?,?) ON DUPLICATE KEY UPDATE v=VALUES(v)',
    [key,JSON.stringify(value)]);
  if(r===null)throw new Error('Database unavailable — not saved.');
}
export async function getCommentsMap(){const m=await kvGet('comments','comments.json',{});return m&&typeof m==='object'?m:{};}
export async function saveCommentsMap(m){await kvSet('comments',m);}
export async function getComments(){
  const all=await getCommentsMap();
  return Object.entries(all).flatMap(([slug,items])=>
    (items||[]).map((c,i)=>({slug,index:i,...c})));
}
export async function deleteComment(slug,index){
  const all=await getCommentsMap();
  if(Array.isArray(all[slug])&&Number.isInteger(index)&&index>=0&&index<all[slug].length){
    all[slug].splice(index,1);await saveCommentsMap(all);return true;}
  return false;
}
export async function setCommentStatus(slug,index,status){
  const all=await getCommentsMap();
  if(Array.isArray(all[slug])&&Number.isInteger(index)&&index>=0&&index<all[slug].length){
    all[slug][index]={...all[slug][index],status};await saveCommentsMap(all);return true;}
  return false;
}
export const slugify=s=>String(s||'').toLowerCase().trim()
  .replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,120);

export const defaultSettings={newsletter:{provider:'none',apiKey:'',listId:'',siteUrl:'',fromEmail:'takepetsc@gmail.com',smtpHost:'smtp.gmail.com',smtpPort:'587',smtpUser:'takepetsc@gmail.com',smtpPass:''},
 adsense:{enabled:false,code:'',placements:{header:false,inArticle:true,sidebar:false,footer:false}},
 branding:{logo:null,favicon:null}};
export async function getSettings(){const s=await kvGet('settings','settings.json',null);
 return {newsletter:{...defaultSettings.newsletter,...(s?.newsletter||{})},
  adsense:{...defaultSettings.adsense,...(s?.adsense||{}),placements:{...defaultSettings.adsense.placements,...(s?.adsense?.placements||{})}},
  branding:{...defaultSettings.branding,...(s?.branding||{})}};}
export async function saveSettings(s){await kvSet('settings',s);}
export async function getSubscribers(){const l=await kvGet('subscribers','subscribers.json',[]);return Array.isArray(l)?l:[];}
export async function saveSubscribers(l){await kvSet('subscribers',l);}
export async function getAffiliates(){const l=await kvGet('affiliates','affiliates.json',[]);return Array.isArray(l)?l:[];}
export async function saveAffiliates(l){await kvSet('affiliates',l);}
export async function getAnalytics(){
  try{
    const rows=await dbQuery('SELECT data FROM analytics WHERE id=1');
    if(rows&&rows.length)return parseData(rows[0].data)||{total:0,byPath:{},byDay:{}};
    if(rows)return readJson(path.join(DATA,'analytics.json'),{total:0,byPath:{},byDay:{}});
  }catch(e){console.error('getAnalytics',e?.message);}
  return readJson(path.join(DATA,'analytics.json'),{total:0,byPath:{},byDay:{}});
}
export async function recordView(p){const a=await getAnalytics();const day=new Date().toISOString().slice(0,10);
 a.total=(a.total||0)+1;
 if(a.byPath[p]!=null||Object.keys(a.byPath).length<500)a.byPath[p]=(a.byPath[p]||0)+1;
 if(a.byDay[day]!=null||Object.keys(a.byDay).length<400)a.byDay[day]=(a.byDay[day]||0)+1;
 const r=await dbQuery('INSERT INTO analytics (id,data) VALUES (1,?) ON DUPLICATE KEY UPDATE data=VALUES(data)',[JSON.stringify(a)]);
 if(r===null)console.error('recordView: DB unavailable, view not recorded');
 return a;}
