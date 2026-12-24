import {posts,categories} from '@/lib/posts';import {Card,Breadcrumbs} from '@/components/ui';import {notFound} from 'next/navigation';
export function generateStaticParams(){return categories.map(c=>({slug:c.slug}))}
export default async function Cat({params}){const {slug}=await params;const c=categories.find(x=>x.slug===slug);if(!c)notFound();const list=posts.filter(p=>p.cat===slug);
return <section className="wrap" style={{paddingTop:40}}><Breadcrumbs items={[{label:'Home',href:'/'},{label:'Blog',href:'/blog'},{label:c.name}]}/><div className="eyebrow">Category</div><h1>{c.name}</h1><p className="lead">{c.desc}</p><div className="grid">{list.length?list.map(p=><Card key={p.slug} p={p}/>):<p>Guides coming soon.</p>}</div></section>}
