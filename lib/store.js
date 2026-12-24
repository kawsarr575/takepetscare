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

async function readJson(file,fallback){
  try{return JSON.parse(await fs.readFile(file,'utf8'));}catch{return fallback;}
}
async function writeJson(file,data){
  await fs.mkdir(DATA,{recursive:true});
  await fs.writeFile(file,JSON.stringify(data,null,2));
}
function seedPost(p){
  return {slug:p.slug,title:p.title,category:p.cat,excerpt:p.excerpt,
    content:contentToHtml((p.body||[]).join('\n\n')),featured:postImage(p),alt:p.title,
    seoTitle:p.title,seoDescription:p.excerpt,status:'published',
    scheduledAt:'',date:p.date,updatedAt:new Date().toISOString()};
}
export async function getPosts(){
  let list=await readJson(POSTS_FILE,null);
  if(!Array.isArray(list)){list=seedPosts.map(seedPost);await writeJson(POSTS_FILE,list);}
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
  if(Array.isArray(all[slug])){all[slug].splice(index,1);await writeJson(COMMENTS_FILE,all);return true;}
  return false;
}
export const slugify=s=>String(s||'').toLowerCase().trim()
  .replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,120);
