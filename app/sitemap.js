import {posts,visibleCategories,SITE,isoDate,totalPagesFor} from '@/lib/posts';
export default function sitemap(){
  const now=new Date();
  const staticPages=['','/blog','/about-us','/contact','/privacy-policy','/terms-conditions']
    .map(u=>({url:SITE+u,lastModified:now,changeFrequency:u===''||u==='/blog'?'daily':'monthly',priority:u===''?1:0.7}));
  const blogPages=Array.from({length:totalPagesFor(posts)-1},(_,i)=>(
    {url:`${SITE}/blog/page/${i+2}`,lastModified:now,changeFrequency:'daily',priority:0.6}));
  const cats=visibleCategories.map(c=>({url:`${SITE}/category/${c.slug}`,lastModified:now,changeFrequency:'weekly',priority:0.8}));
  const articles=posts.map(p=>({url:`${SITE}/${p.slug}`,lastModified:new Date(isoDate(p)),changeFrequency:'monthly',priority:0.9}));
  return [...staticPages,...blogPages,...cats,...articles];
}
