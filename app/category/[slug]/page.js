import {posts,categories} from '@/lib/posts';
import Archive from '@/components/archive';
import {notFound} from 'next/navigation';

export function generateStaticParams(){return categories.map(c=>({slug:c.slug}))}

export async function generateMetadata({params}){
  const {slug}=await params;
  const c=categories.find(x=>x.slug===slug);
  return c?{title:`${c.name} — Take Pets Care`,description:c.desc}:{};
}

export default async function Cat({params}){
  const {slug}=await params;
  const c=categories.find(x=>x.slug===slug);
  if(!c) notFound();
  const list=posts.filter(p=>p.cat===slug);
  return <Archive
    crumbs={[{label:'Home',href:'/'},{label:'Blog',href:'/blog'},{label:c.name}]}
    eyebrow="Category" title={c.name} lead={c.desc}
    list={list} base={`/category/${slug}`} page={1}/>;
}
