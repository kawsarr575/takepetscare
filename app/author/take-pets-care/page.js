import Link from 'next/link';
import {publicPosts,visibleCategoriesFor,SITE} from '@/lib/posts';

export const revalidate=60;
import {Breadcrumbs,Card} from '@/components/ui';
import {slimPost} from '@/lib/site';

const AUTHOR_URL=`${SITE}/author/take-pets-care`;
const description='Take Pets Care publishes practical, vet-informed indoor cat care guides for apartment owners in the US, UK, Canada and Australia.';

export const metadata={
  title:'Take Pets Care, Author',
  description,
  alternates:{canonical:AUTHOR_URL},
  openGraph:{type:'website',siteName:'Take Pets Care',locale:'en_US',url:AUTHOR_URL,
    title:'Take Pets Care, Author',description,
    images:[{url:'/images/og-default.svg',width:1200,height:630,alt:'Take Pets Care'}]},
  twitter:{card:'summary_large_image',title:'Take Pets Care, Author',
    description,images:['/images/og-default.svg']},
  robots:{index:true,follow:true},
};

const orgLd={
  '@context':'https://schema.org',
  '@type':'ProfilePage',
  url:AUTHOR_URL,
  mainEntity:{
    '@type':'Organization',
    '@id':`${AUTHOR_URL}#organization`,
    name:'Take Pets Care',
    url:AUTHOR_URL,
    description,
    url:SITE,
    knowsAbout:['Indoor cat care','Cat nutrition','Cat health and wellness','Cat enrichment','Traveling with pets'],
  },
};
const breadcrumbLd={
  '@context':'https://schema.org',
  '@type':'BreadcrumbList',
  itemListElement:[
    {'@type':'ListItem',position:1,name:'Home',item:SITE},
    {'@type':'ListItem',position:2,name:'Take Pets Care',item:AUTHOR_URL},
  ],
};

export default async function AuthorPage(){
  // Every guide is published by Take Pets Care.
  const authored=await publicPosts();
  const visibleCategories=await visibleCategoriesFor();
  return (
    <section className="author-wrap wrap">
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(orgLd)}}/>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(breadcrumbLd)}}/>
      <Breadcrumbs items={[{label:'Home',href:'/'},{label:'Take Pets Care'}]}/>

      <header className="author-hero">
        <div className="author-avatar" aria-hidden="true">TP<span className="author-avatarPaw">🐾</span></div>
        <div className="author-intro">
          <p className="author-eyebrow">Author</p>
          <h1 className="author-name">Take Pets Care</h1>
          <p className="author-role">Author</p>
          <p className="author-bio">
            Take Pets Care helps indoor cat owners in the US, UK, Canada
            and Australia care for their cats in apartments and small homes. Every guide is
            researched from trusted sources — Cornell Feline Health Center, ASPCA,
            iCatCare and RSPCA — and written in plain English, with clear signs for
            when it is time to call the vet.
          </p>
          <div className="author-stats">
            <span><strong>{authored.length}</strong> {authored.length===1?'guide':'guides'} edited</span>
            <span><strong>{visibleCategories.length}</strong> topics covered</span>
          </div>
          <div className="author-topics">
            {visibleCategories.map(c=><Link key={c.slug} href={`/category/${c.slug}`}>{c.name}</Link>)}
          </div>
        </div>
      </header>

      <h2 className="author-postsTitle">Guides by Take Pets Care</h2>
      {authored.length
        ? <div className="grid author-grid">{authored.map(p=><Card key={p.slug} p={slimPost(p)}/>)}</div>
        : <p className="author-empty">No guides published yet — check back soon, or <Link href="/blog">browse the blog</Link>.</p>}
    </section>
  );
}
