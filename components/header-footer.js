import Link from 'next/link';
import HeaderSearch from '@/components/search';
import ThemeToggle from '@/components/theme-toggle';
import {AnimalIcons} from '@/components/ui';
import {visibleCategoriesFor} from '@/lib/posts';
import {getBranding} from '@/lib/branding';

/* Server-only header/footer: reads branding settings from data/, so
   this file must stay out of client component import graphs. */
/* Default: animated animal mark + wordmark. When the admin uploads a
   logo in Settings, that image replaces the mark (wordmark stays). */
export async function Logo(){
  const branding=await getBranding().catch(()=>null);
  const custom=branding?.logo?.custom;
  return <Link href="/" className="logo">
    {custom
      ? <img className="logoImg" src={branding.logo.url} alt="Take Pets Care logo" width="46" height="46"/>
      : <AnimalIcons/>}
    <span>Take Pets Care<small>INDOOR CAT CARE, MADE SIMPLE</small></span></Link>;
}

export async function Header(){
  const visibleCategories=await visibleCategoriesFor();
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
        <a href="https://shop.takepetscare.com/">Shop</a>
        <span className="headerActions"><HeaderSearch/><ThemeToggle/></span>
      </nav>
    </div></header>
  );
}

export async function Footer(){
  const visibleCategories=await visibleCategoriesFor();
  return (
    <footer className="footer"><div className="wrap foot">
      <div><Logo/><p>Simple, vet-informed indoor cat care for apartment owners in the US, UK, Canada and Australia.</p></div>
      <div><h4>Explore</h4><Link href="/blog">Pet Care Tips</Link>{visibleCategories.map(c=><Link key={c.slug} href={`/category/${c.slug}`}>{c.name}</Link>)}</div>
      <div><h4>Company</h4><Link href="/about-us">About Us</Link><Link href="/contact">Contact Us</Link><Link href="/privacy-policy">Privacy Policy</Link><Link href="/terms-conditions">Terms &amp; Conditions</Link></div>
    </div><div className="wrap copy">&copy; 2026 Take Pets Care. Educational content only &mdash; not a substitute for veterinary care.</div></footer>
  );
}

