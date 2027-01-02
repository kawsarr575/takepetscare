import {publicPosts,categories,visibleCategoriesFor,categoryHasPosts} from '@/lib/posts';

export const revalidate=60;
import Archive from '@/components/archive';
import {slimPost} from '@/lib/site';
import {notFound} from 'next/navigation';

export async function generateStaticParams(){return (await visibleCategoriesFor()).map(c=>({slug:c.slug}))}

export async function generateMetadata({params}){
  const {slug}=await params;
  const c=categories.find(x=>x.slug===slug);
  return c&&(await categoryHasPosts(slug))?{title:`${c.name} — Take Pets Care`,description:c.desc}:{};
}

export default async function Cat({params}){
  const {slug}=await params;
  const c=categories.find(x=>x.slug===slug);
  if(!c||!(await categoryHasPosts(slug))) notFound();
  const list=(await publicPosts()).filter(p=>p.cat===slug).map(slimPost);
  return <Archive
    crumbs={[{label:'Home',href:'/'},{label:'Blog',href:'/blog'},{label:c.name}]}
    eyebrow="Category" title={c.name} lead={c.desc}
    list={list} base={`/category/${slug}`} page={1}/>;
}
