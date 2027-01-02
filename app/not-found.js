import Link from 'next/link';
import HeaderSearch from '@/components/search';
import {publicPosts,visibleCategoriesFor,catName} from '@/lib/posts';

export const metadata={
  title:'Page Not Found',
  description:'The page you are looking for could not be found. Search our indoor cat care guides or browse the latest tips.',
  robots:{index:false,follow:true},
};

function CatFace(){
  return (
    <svg className="nf-cat" viewBox="0 0 48 48" role="img" aria-label="A curious cat">
      <path d="M14 20 L15.5 10 L22 16 Z" fill="#0f766e"/>
      <path d="M34 20 L32.5 10 L26 16 Z" fill="#0f766e"/>
      <ellipse cx="24" cy="27" rx="11" ry="9.5" fill="#0f766e"/>
      <circle cx="20" cy="26" r="1.7" fill="#fff7ed"/>
      <circle cx="28" cy="26" r="1.7" fill="#fff7ed"/>
      <path d="M22.6 30.5 Q24 32 25.4 30.5" stroke="#fff7ed" strokeWidth="1.6" fill="none" strokeLinecap="round"/>
      <path d="M9 28 H15 M33 28 H39 M10.5 32 L15.5 30.5 M37.5 32 L32.5 30.5" stroke="#e2725b" strokeWidth="1.4" strokeLinecap="round"/>
    </svg>
  );
}

export default async function NotFound(){
  const popular=(await publicPosts()).slice(0,3);
  const visibleCategories=await visibleCategoriesFor();
  return (
    <section className="nf-wrap wrap">
      <div className="nf-paws" aria-hidden="true"><span>🐾</span><span>🐾</span><span>🐾</span></div>
      <div className="nf-code" aria-hidden="true"><span>4</span><CatFace/><span>4</span></div>
      <p className="nf-eyebrow">Page not found</p>
      <h1 className="nf-title">This page wandered off like a cat at 3&nbsp;a.m.</h1>
      <p className="nf-lead">
        The link may be old, or the page may have moved. Try searching our indoor
        cat care guides, or head back to a familiar spot below.
      </p>

      <div className="nf-search">
        <span className="nf-searchLabel">Search our guides</span>
        <HeaderSearch/>
      </div>

      <div className="nf-actions">
        <Link className="btn nf-btn" href="/">← Back to Home</Link>
        <Link className="btn alt nf-btn" href="/blog">Browse Pet Care Tips</Link>
      </div>

      <div className="nf-cats">
        <span className="nf-catsLabel">Or explore a category:</span>
        <div className="nf-chips">
          {visibleCategories.map(c=><Link key={c.slug} href={`/category/${c.slug}`}>{c.name}</Link>)}
        </div>
      </div>

      {popular.length>0&&(
        <div className="nf-popular">
          <h2 className="nf-popularTitle">Popular guides</h2>
          <ul className="nf-popularList">
            {popular.map(p=>(
              <li key={p.slug}>
                <Link href={`/${p.slug}`}>
                  <span className="nf-popularEmoji" aria-hidden="true">{p.emoji}</span>
                  <span className="nf-popularText">
                    <strong>{p.title}</strong>
                    <small>{catName(p.cat)} · {p.read}</small>
                  </span>
                  <span className="nf-popularArrow" aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
