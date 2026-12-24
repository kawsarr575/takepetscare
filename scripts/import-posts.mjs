import fs from 'fs';import path from 'path';
const root=process.cwd();
const src=JSON.parse(fs.readFileSync(path.join(root,'data/import-posts.json'),'utf8'));
const clean=h=>String(h||'')
 .replace(/<!--[\s\S]*?-->/g,'')
 .replace(/<figure[\s\S]*?<\/figure>/gi,'').replace(/<img[^>]*>/gi,'')
 .replace(/\s(class|style|id|data-[a-z-]+)="[^"]*"/gi,'')
 .replace(/<p>\s*(&nbsp;)?\s*<\/p>/gi,'').replace(/\n{3,}/g,'\n\n').trim();
const strip=h=>clean(h).replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
const fmt=d=>new Date(d.replace(' ','T')).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'});
const cats=src.categories.filter(c=>+c.count>0).map(c=>({slug:c.slug,name:c.name,desc:c.description}));
const posts=src.posts.map(p=>{
 const content=clean(p.content),words=strip(content).split(' ').length;
 const excerpt=(p.seo?.description||strip(content).slice(0,180)).trim();
 return {slug:p.slug,title:p.title,cat:p.categories[0]?.slug||'pet-care-tips',cats:p.categories.map(c=>c.slug),
  date:fmt(p.date),iso:p.date.slice(0,10),modified:p.modified?.slice(0,10),read:`${Math.max(2,Math.round(words/200))} min read`,
  excerpt,content,body:[],alt:p.featured_image?.alt||p.title,
  seoTitle:p.seo?.title||p.title,seoDescription:excerpt,status:'published'};
}).sort((a,b)=>b.iso.localeCompare(a.iso));
fs.writeFileSync(path.join(root,'lib/imported.json'),JSON.stringify({categories:cats,posts}));
const store=posts.map(p=>({slug:p.slug,title:p.title,category:p.cat,excerpt:p.excerpt,content:p.content,
 featured:`/images/${p.slug}-v2.svg`,alt:p.alt,seoTitle:p.seoTitle,seoDescription:p.seoDescription,
 status:'published',scheduledAt:'',date:p.date,updatedAt:p.modified||p.iso}));
fs.mkdirSync(path.join(root,'data'),{recursive:true});
fs.writeFileSync(path.join(root,'data/posts.json'),JSON.stringify(store,null,2));
fs.writeFileSync(path.join(root,'data/categories.json'),JSON.stringify(cats,null,2));
console.log(`Imported ${posts.length} posts, ${cats.length} categories`);
