import {publicPosts,categories,visibleCategoriesFor,categoryHasPosts,totalPagesFor} from '@/lib/posts';

export const revalidate=60;
import Archive from '@/components/archive';
import {slimPost} from '@/lib/site';
import {notFound} from 'next/navigation';

export function generateStaticParams(){
  const posts=publicPosts().map(slimPost);
  return visibleCategoriesFor().flatMap(c=>{
    const total=totalPagesFor(posts.filter(p=>p.cat===c.slug));
    return Array.from({length:Math.max(0,total-1)},(_,i)=>({slug:c.slug,page:String(i+2)}));
  });
}

export async function generateMetadata({params}){
  const {slug,page}=await params;
  const c=categories.find(x=>x.slug===slug);
  return c&&categoryHasPosts(slug)?{title:`${c.name} — Page ${page} — Take Pets Care`,description:c.desc}:{};
}

export default async function CatPage({params}){
  const {slug,page}=await params;
  const c=categories.find(x=>x.slug===slug);
  if(!c||!categoryHasPosts(slug)) notFound();
  const list=publicPosts().filter(p=>p.cat===slug).map(slimPost);
  const n=Number(page);
  if(!Number.isInteger(n)||n<2||n>totalPagesFor(list)) notFound();
  return <Archive
    crumbs={[{label:'Home',href:'/'},{label:'Blog',href:'/blog'},{label:c.name,href:`/category/${slug}`},{label:`Page ${n}`}]}
    eyebrow="Category" title={c.name} lead={c.desc}
    list={list} base={`/category/${slug}`} page={n}/>;
}
