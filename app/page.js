import Link from 'next/link';
import Image from 'next/image';
import {posts,categories,catName,postImage} from '@/lib/posts';
import {Card,Breadcrumbs} from '@/components/ui';

export default function Home(){
  const featured=posts[0];
  const latest=posts.slice(1,7);
  return <>
    <section className="hero"><div className="wrap"><Breadcrumbs items={[{label:'Home'}]}/><div className="eyebrow">Indoor cat care, made simple</div>
      <h1>Happy, healthy indoor cats — even in a small apartment</h1>
      <p className="lead">Practical, vet-informed guides for cat owners in the US, UK and Canada. No fluff, no guesswork — just what works in real homes.</p>
      <Link className="btn" href="/blog">Read Latest Tips →</Link><Link className="btn alt" href="/category/pet-food">Cat Nutrition Guides</Link>
      <div className="ticks"><span>✓ Vet-informed sources</span><span>✓ Apartment-friendly</span><span>✓ Updated weekly</span></div>
      <div className="chips">{categories.map(c=><Link key={c.slug} href={`/category/${c.slug}`}>{c.name}</Link>)}</div>
    </div></section>

    <section className="wrap">
      <h2>Featured Guide</h2>
      <article className="featured">
        <Link href={`/${featured.slug}`} className="featuredThumb">
          <Image src={postImage(featured)} alt={featured.title} fill priority sizes="(max-width:900px) 100vw, 640px"/>
        </Link>
        <div className="featuredBody">
          <Link className="chip" href={`/category/${featured.cat}`}>{catName(featured.cat)}</Link>
          <h3><Link href={`/${featured.slug}`}>{featured.title}</Link></h3>
          <p>{featured.excerpt}</p>
          <div className="meta">{featured.date} · {featured.read}</div>
          <Link className="btn" href={`/${featured.slug}`}>Read the Guide →</Link>
        </div>
      </article>
    </section>

    <section className="wrap"><h2>Latest Articles</h2><div className="grid">{latest.map(p=><Card key={p.slug} p={p}/>)}</div></section>

    {categories.map(c=>{
      const list=posts.filter(p=>p.cat===c.slug).slice(0,3);
      return <section key={c.slug} className="wrap catSection">
        <div className="catHead"><div><h2>{c.name}</h2><p>{c.desc}</p></div>
          <Link className="read" href={`/category/${c.slug}`}>View all {c.name} →</Link></div>
        {list.length
          ? <div className="grid">{list.map(p=><Card key={p.slug} p={p}/>)}</div>
          : <p className="catEmpty">Guides for {c.name} are coming soon.</p>}
      </section>;
    })}

    <section className="wrap trust"><div><h3>🐾 Researched, not copied</h3><p>Every guide cites trusted sources like Cornell, ASPCA and iCatCare.</p></div><div><h3>🏠 Made for small spaces</h3><p>Studios, rentals and apartments — advice that fits your actual home.</p></div><div><h3>💬 Plain English</h3><p>Clear steps, honest limits, and when to call the vet.</p></div></section>
    <section className="wrap"><div className="news"><h2>One helpful cat tip a week</h2><p>Join indoor cat owners getting our free checklist and weekly tips.</p><input placeholder="Your email address"/><button>Subscribe</button></div></section>
  </>;
}
