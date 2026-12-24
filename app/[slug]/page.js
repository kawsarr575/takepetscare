import Link from 'next/link';import {posts,catName} from '@/lib/posts';import {Card} from '@/components/ui';import {notFound} from 'next/navigation';
export function generateStaticParams(){return posts.map(p=>({slug:p.slug}))}
export async function generateMetadata({params}){const {slug}=await params;const p=posts.find(x=>x.slug===slug);return p?{title:p.title+' — Take Pets Care',description:p.excerpt}:{}}
export default async function Post({params}){const {slug}=await params;const p=posts.find(x=>x.slug===slug);if(!p)notFound();
return <article className="article"><Link className="chip" href={`/category/${p.cat}`}>{catName(p.cat)}</Link><h1>{p.title}</h1>
<div className="meta">By Kawsar Ahmed, Editor · {p.date} · {p.read}</div>
<div className="heroThumb" style={{background:`linear-gradient(135deg,${p.hue},#134e4a)`}}>{p.emoji}</div>
<div className="toc"><strong>Table of Contents</strong><ul><li>The short answer</li><li>What to do, step by step</li><li>When to call the vet</li><li>FAQ</li></ul></div>
<h2>The short answer</h2><p>{p.excerpt}</p>{p.body.map((t,i)=><p key={i}>{t}</p>)}
<h2>When to call the vet</h2><p>If your cat stops eating for more than a day, strains in the litter box, or hides and will not come out, call your veterinarian promptly.</p>
<p><em>Educational content only — not a substitute for veterinary care. Sources: Cornell Feline Health Center, ASPCA, iCatCare.</em></p>
<h2>Related guides</h2><div className="grid">{posts.filter(x=>x.slug!==p.slug).slice(0,2).map(x=><Card key={x.slug} p={x}/>)}</div></article>}
