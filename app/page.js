import Link from 'next/link';import {posts,categories} from '@/lib/posts';import {Card,Breadcrumbs} from '@/components/ui';
export default function Home(){return <>
<section className="hero"><div className="wrap"><Breadcrumbs items={[{label:'Home'}]}/><div className="eyebrow">Indoor cat care, made simple</div>
<h1>Happy, healthy indoor cats — even in a small apartment</h1>
<p className="lead">Practical, vet-informed guides for cat owners in the US, UK and Canada. No fluff, no guesswork — just what works in real homes.</p>
<Link className="btn" href="/blog">Read Latest Tips →</Link><Link className="btn alt" href="/category/pet-food">Cat Nutrition Guides</Link>
<div className="ticks"><span>✓ Vet-informed sources</span><span>✓ Apartment-friendly</span><span>✓ Updated weekly</span></div>
<div className="chips">{categories.map(c=><Link key={c.slug} href={`/category/${c.slug}`}>{c.name}</Link>)}</div></div></section>
<section className="wrap"><h2>Latest Articles</h2><div className="grid">{posts.slice(0,6).map(p=><Card key={p.slug} p={p}/>)}</div></section>
<section className="wrap trust"><div><h3>🐾 Researched, not copied</h3><p>Every guide cites trusted sources like Cornell, ASPCA and iCatCare.</p></div><div><h3>🏠 Made for small spaces</h3><p>Studios, rentals and apartments — advice that fits your actual home.</p></div><div><h3>💬 Plain English</h3><p>Clear steps, honest limits, and when to call the vet.</p></div></section>
<section className="wrap"><div className="news"><h2>One helpful cat tip a week</h2><p>Join indoor cat owners getting our free checklist and weekly tips.</p><input placeholder="Your email address"/><button>Subscribe</button></div></section>
</>}
