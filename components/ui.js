import Link from 'next/link';
import PostImage from '@/components/post-image';
import HeaderSearch from '@/components/search';
import ThemeToggle from '@/components/theme-toggle';
import {visibleCategories,catName} from '@/lib/posts';

/* Animated logo: cat, dog, bird, rabbit cycle, each ~2.5s, infinite loop (pure CSS). */
function AnimalIcons(){
  return (
    <svg className="logoMark" width="46" height="46" viewBox="0 0 48 48" role="img" aria-label="Take Pets Care logo">
      <rect width="48" height="48" rx="13" fill="#0f766e"/>
      <g className="logoIcon li1" fill="#fff7ed">
        <path d="M14 20 L15.5 10 L22 16 Z"/><path d="M34 20 L32.5 10 L26 16 Z"/>
        <ellipse cx="24" cy="27" rx="11" ry="9.5"/>
        <circle cx="20" cy="26" r="1.7" fill="#0b3b36"/><circle cx="28" cy="26" r="1.7" fill="#0b3b36"/>
        <path d="M22.6 30.5 Q24 32 25.4 30.5" stroke="#0b3b36" strokeWidth="1.6" fill="none" strokeLinecap="round"/>
      </g>
      <g className="logoIcon li2" fill="#fff7ed">
        <ellipse cx="13.5" cy="24" rx="4.5" ry="9" transform="rotate(12 13.5 24)"/>
        <ellipse cx="34.5" cy="24" rx="4.5" ry="9" transform="rotate(-12 34.5 24)"/>
        <ellipse cx="24" cy="25" rx="10.5" ry="10"/>
        <ellipse cx="24" cy="31" rx="5" ry="4" fill="#fde8d7"/>
        <circle cx="19.5" cy="23" r="1.7" fill="#0b3b36"/><circle cx="28.5" cy="23" r="1.7" fill="#0b3b36"/>
        <ellipse cx="24" cy="29.5" rx="2.4" ry="1.8" fill="#0b3b36"/>
      </g>
      <g className="logoIcon li3" fill="#fff7ed">
        <path d="M15 36 Q13 22 24 15 Q35 22 33 36 Q24 40 15 36Z"/>
        <path d="M31 22 L39 25 L31 28 Z" fill="#e2725b"/>
        <path d="M18 27 Q24 24 28 29 Q23 34 18 31Z" fill="#99d5cc"/>
        <circle cx="27" cy="21" r="1.8" fill="#0b3b36"/>
        <path d="M21 38 L21 41 M27 38 L27 41" stroke="#e2725b" strokeWidth="1.8" strokeLinecap="round"/>
      </g>
      <g className="logoIcon li4" fill="#fff7ed">
        <ellipse cx="18" cy="14" rx="3.6" ry="9" transform="rotate(-8 18 14)"/>
        <ellipse cx="30" cy="14" rx="3.6" ry="9" transform="rotate(8 30 14)"/>
        <ellipse cx="18" cy="15" rx="1.7" ry="6" fill="#f4a58f" transform="rotate(-8 18 15)"/>
        <ellipse cx="30" cy="15" rx="1.7" ry="6" fill="#f4a58f" transform="rotate(8 30 15)"/>
        <ellipse cx="24" cy="31" rx="10" ry="8.5"/>
        <circle cx="20" cy="30" r="1.6" fill="#0b3b36"/><circle cx="28" cy="30" r="1.6" fill="#0b3b36"/>
        <path d="M22.8 34 Q24 35.2 25.2 34" stroke="#0b3b36" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      </g>
      <circle cx="40" cy="8" r="3.6" fill="#e2725b"/>
    </svg>
  );
}

export function Logo(){
  return <Link href="/" className="logo"><AnimalIcons/><span>Take Pets Care<small>INDOOR CAT CARE, MADE SIMPLE</small></span></Link>;
}

export function Header(){
  return (
    <header className="header"><div className="wrap nav"><Logo/>
      <nav className="mainNav">
        <Link href="/">Home</Link>
        <Link href="/blog">Pet Care Tips</Link>
        <div className="dropdown">
          <button type="button" className="dropBtn" aria-haspopup="true">Categories <span aria-hidden="true">&#9662;</span></button>
          <div className="dropMenu">
            {visibleCategories.map(c=><Link key={c.slug} href={`/category/${c.slug}`}>{c.name}</Link>)}
          </div>
        </div>
        <Link href="/about-us">About</Link>
        <Link href="/contact">Contact Us</Link>
        <span className="headerActions"><HeaderSearch/><ThemeToggle/></span>
      </nav>
    </div></header>
  );
}

export function Footer(){
  return (
    <footer className="footer"><div className="wrap foot">
      <div><Logo/><p>Simple, vet-informed indoor cat care for apartment owners in the US, UK, Canada and Australia.</p></div>
      <div><h4>Explore</h4><Link href="/blog">Pet Care Tips</Link>{visibleCategories.map(c=><Link key={c.slug} href={`/category/${c.slug}`}>{c.name}</Link>)}</div>
      <div><h4>Company</h4><Link href="/about-us">About Us</Link><Link href="/contact">Contact Us</Link><Link href="/privacy-policy">Privacy Policy</Link><Link href="/terms-conditions">Terms &amp; Conditions</Link></div>
    </div><div className="wrap copy">&copy; 2026 Take Pets Care. Educational content only &mdash; not a substitute for veterinary care.</div></footer>
  );
}

export function Breadcrumbs({items}){
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb"><ol>
      {items.map((it,i)=>(
        <li key={i}>
          {it.href && i<items.length-1 ? <Link href={it.href}>{it.label}</Link> : <span aria-current="page">{it.label}</span>}
          {i<items.length-1 && <span className="crumbSep" aria-hidden="true">&#8250;</span>}
        </li>
      ))}
    </ol></nav>
  );
}

export function Card({p}){
  return (
    <article className="card">
      <Link href={`/${p.slug}`} className="thumb"><PostImage post={p} fill sizes="(max-width:700px) 100vw, 380px" loading="lazy"/></Link>
      <div className="cardBody">
        <Link className="chip" href={`/category/${p.cat}`}>{catName(p.cat)}</Link>
        <h3><Link href={`/${p.slug}`}>{p.title}</Link></h3>
        <p>{p.excerpt}</p>
        <div className="meta">{p.date} &middot; {p.read}</div>
        <Link className="read" href={`/${p.slug}`}>Read More &rarr;</Link>
      </div>
    </article>
  );
}
