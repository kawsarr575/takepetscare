import {posts,categories,visibleCategories,categoryHasPosts} from '@/lib/posts';
import Archive from '@/components/archive';
import {notFound} from 'next/navigation';

export function generateStaticParams(){return visibleCategories.map(c=>({slug:c.slug}))}

export async function generateMetadata({params}){
  const {slug}=await params;
  const c=categories.find(x=>x.slug===slug);
  return c&&categoryHasPosts(slug)?{title:`${c.name} — Take Pets Care`,description:c.desc}:{};
}

export default async function Cat({params}){
  const {slug}=await params;
  const c=categories.find(x=>x.slug===slug);
  if(!c||!categoryHasPosts(slug)) notFound();
  const list=posts.filter(p=>p.cat===slug);
  return <Archive
    crumbs={[{label:'Home',href:'/'},{label:'Blog',href:'/blog'},{label:c.name}]}
    eyebrow="Category" title={c.name} lead={c.desc}
    list={list} base={`/category/${slug}`} page={1}/>;
}
