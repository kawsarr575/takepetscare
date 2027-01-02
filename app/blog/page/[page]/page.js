import {publicPosts,totalPagesFor} from '@/lib/posts';

export const revalidate=60;
import Archive from '@/components/archive';
import {slimPost} from '@/lib/site';
import {notFound} from 'next/navigation';

export async function generateStaticParams(){
  const total=totalPagesFor(await publicPosts());
  return Array.from({length:Math.max(0,total-1)},(_,i)=>({page:String(i+2)}));
}

export async function generateMetadata({params}){
  const {page}=await params;
  return {title:`Pet Care Tips — Page ${page} — Take Pets Care`};
}

export default async function BlogPage({params}){
  const {page}=await params;
  const n=Number(page);
  const posts=(await publicPosts()).map(slimPost);
  if(!Number.isInteger(n)||n<2||n>totalPagesFor(posts)) notFound();
  return <Archive
    crumbs={[{label:'Home',href:'/'},{label:'Blog',href:'/blog'},{label:`Page ${n}`}]}
    eyebrow="Blog" title="Pet Care Tips"
    lead="Litter, feeding, behavior and everyday health for indoor cats."
    list={posts} base="/blog" page={n}/>;
}
