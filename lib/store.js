import {promises as fs} from 'fs';
import path from 'path';
import {posts as seedPosts,categories as seedCats,postImage} from '@/lib/posts';
import {contentToHtml} from '@/lib/sanitize';

/* Demo data store: JSON files in data/ (gitignored).
   TODO (DB step): replace with MySQL tables (posts, categories, comments)
   and wire the public pages to read from the DB instead of lib/posts.js. */
const DATA=path.join(process.cwd(),'data');
const POSTS_FILE=path.join(DATA,'posts.json');
const CATS_FILE=path.join(DATA,'categories.json');
const COMMENTS_FILE=path.join(DATA,'comments.json');
const SEEDED_FILE=path.join(DATA,'.seeded-posts.json');

async function readJson(file,fallback){
  try{return JSON.parse(await fs.readFile(file,'utf8'));}catch{return fallback;}
}
async function writeJson(file,data){
  await fs.mkdir(DATA,{recursive:true});
  await fs.writeFile(file,JSON.stringify(data,null,2));
}
function seedPost(p){
  const publishAt=p.publishAt||p.scheduledAt||'';
  return {slug:p.slug,title:p.title,category:p.cat,excerpt:p.excerpt,
    content:p.content||contentToHtml((p.body||[]).join('\n\n')),featured:postImage(p),
    alt:p.alt||p.title,author:p.author||'Take Pets Care',
    seoTitle:p.seoTitle||p.title,seoDescription:p.seoDescription||p.excerpt,
    primaryKeyword:p.primaryKeyword||'',
    secondaryKeywords:Array.isArray(p.secondaryKeywords)?p.secondaryKeywords:[],
    searchIntent:p.searchIntent||'',researchNotes:p.researchNotes||'',
    status:p.status==='scheduled'||publishAt?'scheduled':(p.status||'published'),
    publishAt,scheduledAt:publishAt,
    date:p.date,updatedAt:new Date().toISOString()};
}
export async function getPosts(){
  let list=await readJson(POSTS_FILE,null);
  if(!Array.isArray(list)){list=seedPosts.map(seedPost);await writeJson(POSTS_FILE,list);
    await writeJson(SEEDED_FILE,seedPosts.map(p=>p.slug));return list;}
  /* Merge seed posts added in later deploys exactly once, so the admin
     sees them and can edit them; a deleted seed post stays deleted. */
  const seeded=await readJson(SEEDED_FILE,[]);
  const known=new Set(Array.isArray(seeded)?seeded:[]);
  const fresh=seedPosts.filter(p=>!known.has(p.slug)&&!list.some(x=>x.slug===p.slug));
  if(fresh.length){list=[...fresh.map(seedPost),...list];await writeJson(POSTS_FILE,list);}
  const allSeeded=[...new Set([...known,...seedPosts.map(p=>p.slug)])];
  if(allSeeded.length!==known.size)await writeJson(SEEDED_FILE,allSeeded);
  /* Backfill keyword/research fields on posts seeded before those
     fields existed, without overwriting admin edits. */
  let changed=false;
  for(const item of list){
    const seed=seedPosts.find(p=>p.slug===item.slug);
    if(!seed)continue;
    for(const k of ['primaryKeyword','searchIntent','researchNotes'])
      if(!item[k]&&seed[k]){item[k]=seed[k];changed=true;}
    if((!Array.isArray(item.secondaryKeywords)||!item.secondaryKeywords.length)
        &&Array.isArray(seed.secondaryKeywords)&&seed.secondaryKeywords.length){
      item.secondaryKeywords=seed.secondaryKeywords;changed=true;}
    if(!item.publishAt&&item.scheduledAt){item.publishAt=item.scheduledAt;changed=true;}
  }
  if(changed)await writeJson(POSTS_FILE,list);
  return list;
}
export async function savePosts(list){await writeJson(POSTS_FILE,list);}
export async function getCategories(){
  let list=await readJson(CATS_FILE,null);
  if(!Array.isArray(list)){list=seedCats;await writeJson(CATS_FILE,list);}
  return list;
}
export async function saveCategories(list){await writeJson(CATS_FILE,list);}
export async function getComments(){
  const all=await readJson(COMMENTS_FILE,{});
  return Object.entries(all).flatMap(([slug,items])=>
    (items||[]).map((c,i)=>({slug,index:i,...c})));
}
export async function deleteComment(slug,index){
  const all=await readJson(COMMENTS_FILE,{});
  if(Array.isArray(all[slug])&&Number.isInteger(index)&&index>=0&&index<all[slug].length){
    all[slug].splice(index,1);await writeJson(COMMENTS_FILE,all);return true;}
  return false;
}
export async function setCommentStatus(slug,index,status){
  const all=await readJson(COMMENTS_FILE,{});
  if(Array.isArray(all[slug])&&Number.isInteger(index)&&index>=0&&index<all[slug].length){
    all[slug][index]={...all[slug][index],status};await writeJson(COMMENTS_FILE,all);return true;}
  return false;
}
export const slugify=s=>String(s||'').toLowerCase().trim()
  .replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,120);

const SETTINGS_FILE=path.join(DATA,'settings.json');
const SUBS_FILE=path.join(DATA,'subscribers.json');
const AFF_FILE=path.join(DATA,'affiliates.json');
const ANALYTICS_FILE=path.join(DATA,'analytics.json');
export const defaultSettings={newsletter:{provider:'none',apiKey:'',listId:'',siteUrl:'',fromEmail:'takepetsc@gmail.com',smtpHost:'smtp.gmail.com',smtpPort:'587',smtpUser:'takepetsc@gmail.com',smtpPass:''},
 adsense:{enabled:false,code:'',placements:{header:false,inArticle:true,sidebar:false,footer:false}},
 branding:{logo:null,favicon:null}};
export async function getSettings(){const s=await readJson(SETTINGS_FILE,null);
 return {newsletter:{...defaultSettings.newsletter,...(s?.newsletter||{})},
  adsense:{...defaultSettings.adsense,...(s?.adsense||{}),placements:{...defaultSettings.adsense.placements,...(s?.adsense?.placements||{})}},
  branding:{...defaultSettings.branding,...(s?.branding||{})}};}
export async function saveSettings(s){await writeJson(SETTINGS_FILE,s);}
export async function getSubscribers(){const l=await readJson(SUBS_FILE,[]);return Array.isArray(l)?l:[];}
export async function saveSubscribers(l){await writeJson(SUBS_FILE,l);}
export async function getAffiliates(){const l=await readJson(AFF_FILE,[]);return Array.isArray(l)?l:[];}
export async function saveAffiliates(l){await writeJson(AFF_FILE,l);}
export async function getAnalytics(){return await readJson(ANALYTICS_FILE,{total:0,byPath:{},byDay:{}});}
export async function recordView(p){const a=await getAnalytics();const day=new Date().toISOString().slice(0,10);
 a.total=(a.total||0)+1;
 /* Cap distinct paths/days so the beacon cannot grow the file without bound. */
 if(a.byPath[p]!=null||Object.keys(a.byPath).length<500)a.byPath[p]=(a.byPath[p]||0)+1;
 if(a.byDay[day]!=null||Object.keys(a.byDay).length<400)a.byDay[day]=(a.byDay[day]||0)+1;
 await writeJson(ANALYTICS_FILE,a);return a;}
