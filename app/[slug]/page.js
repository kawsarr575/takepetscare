import Link from 'next/link';
import {existsSync} from 'fs';
import path from 'path';
import PostImage from '@/components/post-image';
import {posts,catName,SITE,postImage,postImageFallback,isoDate} from '@/lib/posts';
import Comments from '@/components/comments';
import {Breadcrumbs} from '@/components/ui';
import ShareButtons from '@/components/share';
import RelatedSlider from '@/components/slider';
import {notFound} from 'next/navigation';

/* OG/schema image: webp if the file exists on this server, else svg. */
const resolvedPostImage=p=>existsSync(path.join(process.cwd(),'public','images',`${p.slug}.webp`))?postImage(p):postImageFallback(p);

export function generateStaticParams(){return posts.map(p=>({slug:p.slug}))}
export async function generateMetadata({params}){const {slug}=await params;const p=posts.find(x=>x.slug===slug);if(!p)return{};
  const url=`${SITE}/${p.slug}`,img=resolvedPostImage(p);
  return {title:p.title,description:p.excerpt,alternates:{canonical:url},
    openGraph:{type:'article',siteName:'Take Pets Care',locale:'en_US',url,title:p.title,description:p.excerpt,
      publishedTime:isoDate(p),authors:['Kawsar Ahmed'],section:catName(p.cat),
      images:[{url:img,width:1200,height:675,alt:p.title}]},
    twitter:{card:'summary_large_image',title:p.title,description:p.excerpt,images:[img]}};}

const toc=[
  ['short-answer','The short answer'],
  ['step-by-step','What to do, step by step'],
  ['when-to-call-the-vet','When to call the vet'],
  ['faq','FAQ'],
];

export default async function Post({params}){
  const {slug}=await params;
  const p=posts.find(x=>x.slug===slug);
  if(!p) notFound();
  const related=[...posts.filter(x=>x.slug!==p.slug&&x.cat===p.cat),...posts.filter(x=>x.slug!==p.slug&&x.cat!==p.cat)];
  return (
    <article className="article wrap">
      <Breadcrumbs items={[{label:'Home',href:'/'},{label:'Blog',href:'/blog'},{label:p.title}]}/>
      <div className="heroThumb"><PostImage post={p} fill priority sizes="(max-width:1200px) 100vw, 1200px"/></div>
      <ShareButtons title={p.title} slug={p.slug}/>
      <h1>{p.title}</h1>
      <div className="meta authorLine">
        <span>By Kawsar Ahmed, Editor &middot; {p.date} &middot; {p.read}</span>
        <Link className="chip" href={`/category/${p.cat}`}>{catName(p.cat)}</Link>
      </div>

      <div className="postLayout">
        <aside className="tocCol">
          <div className="toc">
            <strong>Table of Contents</strong>
            <ul>{toc.map(([id,label])=><li key={id}><a href={`#${id}`}>{label}</a></li>)}</ul>
          </div>
        </aside>

        <div className="postBody">
          <section id="short-answer">
            <h2>The short answer</h2>
            <p>{p.excerpt}</p>
            {p.body.map((t,i)=><p key={i}>{t}</p>)}
          </section>

          <section id="step-by-step">
            <h2>What to do, step by step</h2>
            <ol className="steps">
              <li>Start with the basics today &mdash; fresh water, a clean litter box, and a predictable feeding time.</li>
              <li>Add two short play sessions, one in the morning and one in the evening.</li>
              <li>Put the weekly and monthly checks on your calendar so nothing gets skipped.</li>
              <li>Watch appetite, litter habits and energy &mdash; small changes are the earliest warning signs.</li>
            </ol>
          </section>

          <section id="when-to-call-the-vet">
            <h2>When to call the vet</h2>
            <p>If your cat stops eating for more than a day, strains in the litter box, or hides and will not come out, call your veterinarian promptly.</p>
            <p><em>Educational content only &mdash; not a substitute for veterinary care. Sources: Cornell Feline Health Center, ASPCA, iCatCare.</em></p>
          </section>

          <section id="faq">
            <h2>FAQ</h2>
            <h3>How soon will I see a difference?</h3>
            <p>Most cats settle into a new routine within one to two weeks if you keep the timing consistent.</p>
            <h3>Does this work in a studio apartment?</h3>
            <p>Yes &mdash; the routine is designed for small spaces. Placement and consistency matter more than square footage.</p>
          </section>

          <ShareButtons title={p.title} slug={p.slug}/>
        </div>
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify([
        {'@context':'https://schema.org','@type':'Article',headline:p.title,description:p.excerpt,
         image:SITE+resolvedPostImage(p),datePublished:isoDate(p),dateModified:isoDate(p),
         author:{'@type':'Person',name:'Kawsar Ahmed'},
         publisher:{'@type':'Organization',name:'Take Pets Care',logo:{'@type':'ImageObject',url:SITE+'/logo.svg'}},
         mainEntityOfPage:{'@type':'WebPage','@id':`${SITE}/${p.slug}`}},
        {'@context':'https://schema.org','@type':'FAQPage',mainEntity:[
          {'@type':'Question',name:'How soon will I see a difference?',acceptedAnswer:{'@type':'Answer',text:'Most cats settle into a new routine within one to two weeks if you keep the timing consistent.'}},
          {'@type':'Question',name:'Does this work in a studio apartment?',acceptedAnswer:{'@type':'Answer',text:'Yes — the routine is designed for small spaces. Placement and consistency matter more than square footage.'}}]},
        {'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[
          {'@type':'ListItem',position:1,name:'Home',item:SITE},
          {'@type':'ListItem',position:2,name:'Blog',item:SITE+'/blog'},
          {'@type':'ListItem',position:3,name:p.title,item:`${SITE}/${p.slug}`}]}
      ])}}/>
      <Comments slug={p.slug}/>
      <section className="related">
        <h2>Related guides</h2>
        <RelatedSlider posts={related}/>
      </section>
    </article>
  );
}
