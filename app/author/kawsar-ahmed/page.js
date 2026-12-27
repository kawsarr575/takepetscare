import Link from 'next/link';
import {posts,visibleCategories,SITE} from '@/lib/posts';
import {Breadcrumbs,Card} from '@/components/ui';

const AUTHOR_URL=`${SITE}/author/kawsar-ahmed`;
const description='Kawsar Ahmed is the editor of Take Pets Care, researching and editing practical, vet-informed indoor cat care guides for apartment owners in the US, UK, Canada and Australia.';

export const metadata={
  title:'Kawsar Ahmed, Editor',
  description,
  alternates:{canonical:AUTHOR_URL},
  openGraph:{type:'profile',siteName:'Take Pets Care',locale:'en_US',url:AUTHOR_URL,
    title:'Kawsar Ahmed, Editor — Take Pets Care',description,
    firstName:'Kawsar',lastName:'Ahmed',username:'kawsar-ahmed',
    images:[{url:'/images/og-default.svg',width:1200,height:630,alt:'Kawsar Ahmed — Take Pets Care'}]},
  twitter:{card:'summary_large_image',title:'Kawsar Ahmed, Editor — Take Pets Care',
    description,images:['/images/og-default.svg']},
  robots:{index:true,follow:true},
};

const personLd={
  '@context':'https://schema.org',
  '@type':'ProfilePage',
  url:AUTHOR_URL,
  mainEntity:{
    '@type':'Person',
    '@id':`${AUTHOR_URL}#person`,
    name:'Kawsar Ahmed',
    url:AUTHOR_URL,
    jobTitle:'Editor',
    description,
    worksFor:{'@type':'Organization',name:'Take Pets Care',url:SITE},
    knowsAbout:['Indoor cat care','Cat nutrition','Cat health and wellness','Cat enrichment','Traveling with pets'],
  },
};
const breadcrumbLd={
  '@context':'https://schema.org',
  '@type':'BreadcrumbList',
  itemListElement:[
    {'@type':'ListItem',position:1,name:'Home',item:SITE},
    {'@type':'ListItem',position:2,name:'Kawsar Ahmed',item:AUTHOR_URL},
  ],
};

export default function AuthorPage(){
  // For now every guide in lib/posts is edited by Kawsar Ahmed.
  const authored=posts;
  return (
    <section className="author-wrap wrap">
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(personLd)}}/>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(breadcrumbLd)}}/>
      <Breadcrumbs items={[{label:'Home',href:'/'},{label:'Kawsar Ahmed'}]}/>

      <header className="author-hero">
        <div className="author-avatar" aria-hidden="true">KA<span className="author-avatarPaw">🐾</span></div>
        <div className="author-intro">
          <p className="author-eyebrow">Author</p>
          <h1 className="author-name">Kawsar Ahmed</h1>
          <p className="author-role">Editor, Take Pets Care</p>
          <p className="author-bio">
            Kawsar Ahmed edits Take Pets Care, helping indoor cat owners in the US, UK, Canada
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

      <h2 className="author-postsTitle">Guides edited by Kawsar Ahmed</h2>
      {authored.length
        ? <div className="grid author-grid">{authored.map(p=><Card key={p.slug} p={p}/>)}</div>
        : <p className="author-empty">No guides published yet — check back soon, or <Link href="/blog">browse the blog</Link>.</p>}
    </section>
  );
}
