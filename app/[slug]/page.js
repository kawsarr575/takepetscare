import Link from 'next/link';
import PostImage from '@/components/post-image';
import {posts,publicPosts,isPostPublic,catName,SITE,postImage,isoDate} from '@/lib/posts';
import Comments from '@/components/comments';
import {Breadcrumbs} from '@/components/ui';
import ShareButtons from '@/components/share';
import RelatedSlider from '@/components/slider';
import {notFound} from 'next/navigation';
import {getPosts} from '@/lib/store';
import {contentToHtml,htmlHeadings,faqAccordion,extractFaq} from '@/lib/sanitize';
import AdSense from '@/components/adsense';
import FaqEnhance from '@/components/faq-enhance';
import {slimPost} from '@/lib/site';

// Admin edits (rich-text content) must show without a rebuild.
export const dynamic='force-dynamic';

async function storedPost(slug){
  try{return (await getPosts()).find(x=>x.slug===slug)||null;}catch{return null;}
}
/* A post is live only when its publishAt has passed (seed data) and
   any admin-store override is not draft/future-scheduled. */
const isLive=(p,sp)=>isPostPublic(p)&&(!sp||sp.status==='published'||
  (sp.status==='scheduled'&&(sp.publishAt||sp.scheduledAt)&&
   new Date(sp.publishAt||sp.scheduledAt)<=new Date()));

const resolvedPostImage=p=>postImage(p);

export function generateStaticParams(){return publicPosts().map(p=>({slug:p.slug}))}
export async function generateMetadata({params}){const {slug}=await params;const p=posts.find(x=>x.slug===slug);if(!p||!isPostPublic(p))return{};
  const sp=await storedPost(slug);
  const title=sp?.seoTitle||sp?.title||p.title,desc=sp?.seoDescription||sp?.excerpt||p.excerpt;
  const url=`${SITE}/${p.slug}`,img=resolvedPostImage(p);
  return {title,description:desc,alternates:{canonical:url},robots:{index:true,follow:true},
    openGraph:{type:'article',siteName:'Take Pets Care',locale:'en_US',url,title,description:desc,
      publishedTime:p.publishAt||isoDate(p),authors:['Take Pets Care'],section:catName(p.cat),
      images:[{url:img,width:1200,height:675,alt:p.title}]},
    twitter:{card:'summary_large_image',title,description:desc,images:[img]}};}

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
  const sp=await storedPost(slug);
  if(!isLive(p,sp)) notFound();
  const rawHtml=contentToHtml(sp?.content||p.content||'');
  const contentHtml=faqAccordion(rawHtml);
  const faqPairs=extractFaq(rawHtml);
  const headings=htmlHeadings(contentHtml);
  const rich=headings.length>0; // editor content with H2s drives body + TOC
  const tocItems=rich?headings:toc;
  const pub=publicPosts();
  /* Slim card props only: full post objects would serialize content and
     internal keyword/research fields into the client slider payload. */
  const related=[...pub.filter(x=>x.slug!==p.slug&&x.cat===p.cat),...pub.filter(x=>x.slug!==p.slug&&x.cat!==p.cat)].map(slimPost);
  return (
    <article className="article wrap">
      <Breadcrumbs items={[{label:'Home',href:'/'},{label:'Blog',href:'/blog'},{label:p.title}]}/>
      <div className="heroThumb"><PostImage slug={p.slug} title={p.title} fill priority sizes="(max-width:1200px) 100vw, 1200px"/></div>
      <ShareButtons title={p.title} slug={p.slug}/>
      <h1>{p.title}</h1>
      <div className="meta authorLine">
        <span>By <Link href="/author/take-pets-care">Take Pets Care</Link> &middot; {p.date} &middot; {p.read}</span>
        <Link className="chip" href={`/category/${p.cat}`}>{catName(p.cat)}</Link>
      </div>

      <div className="postLayout">
        <aside className="tocCol">
          <div className="toc">
            <strong>Table of Contents</strong>
            <ul>{tocItems.map(([id,label])=><li key={id}><a href={`#${id}`}>{label}</a></li>)}</ul>
          </div>
        </aside>

        <div className="postBody">
          {rich
            ?<div className="postContent" dangerouslySetInnerHTML={{__html:contentHtml}}/>
            :<>
          <section id="short-answer">
            <h2>The short answer</h2>
            <p>{sp?.excerpt||p.excerpt}</p>
            {contentHtml
              ?<div className="postContent" dangerouslySetInnerHTML={{__html:contentHtml}}/>
              :p.body.map((t,i)=><p key={i}>{t}</p>)}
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
            <div className="faqAccordion">
              <details className="faqItem" open>
                <summary>How soon will I see a difference?</summary>
                <div className="faqAnswer"><p>Most cats settle into a new routine within one to two weeks if you keep the timing consistent.</p></div>
              </details>
              <details className="faqItem">
                <summary>Does this work in a studio apartment?</summary>
                <div className="faqAnswer"><p>Yes &mdash; the routine is designed for small spaces. Placement and consistency matter more than square footage.</p></div>
              </details>
            </div>
          </section>
            </>}

          <aside className="postDisclaimer" aria-label="Disclaimer">
            <strong>Disclaimer</strong>
            <p>This article is for general information only and is not veterinary or medical advice. For your pet&rsquo;s health, always consult a qualified veterinarian. Product details and travel or import rules change and vary by country and provider, so check official sources before you buy or travel.</p>
          </aside>

          <AdSense placement="inArticle"/><ShareButtons title={p.title} slug={p.slug}/>
        </div>
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify([
        {'@context':'https://schema.org','@type':'Article',headline:p.title,description:p.excerpt,
         image:SITE+resolvedPostImage(p),datePublished:p.publishAt||isoDate(p),dateModified:p.modified||p.publishAt||isoDate(p),
         author:{'@type':'Organization',name:'Take Pets Care',url:SITE},
         publisher:{'@type':'Organization',name:'Take Pets Care',logo:{'@type':'ImageObject',url:SITE+'/api/branding/logo'}},
         mainEntityOfPage:{'@type':'WebPage','@id':`${SITE}/${p.slug}`}},
        ...((faqPairs.length||!rich)?[{'@context':'https://schema.org','@type':'FAQPage',mainEntity:
          (faqPairs.length?faqPairs:[
            {q:'How soon will I see a difference?',a:'Most cats settle into a new routine within one to two weeks if you keep the timing consistent.'},
            {q:'Does this work in a studio apartment?',a:'Yes — the routine is designed for small spaces. Placement and consistency matter more than square footage.'}])
          .map(({q,a})=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))}]:[]),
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
    <FaqEnhance/></article>
  );
}
