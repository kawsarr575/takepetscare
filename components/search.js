'use client';
import {useMemo,useRef,useState,useEffect} from 'react';
import Link from 'next/link';
import {posts,catName} from '@/lib/posts';

/* Header search: instant client-side search over post titles/excerpts/categories. */
export default function HeaderSearch(){
  const [open,setOpen]=useState(false);
  const [q,setQ]=useState('');
  const inputRef=useRef(null);
  useEffect(()=>{ if(open) inputRef.current?.focus(); },[open]);
  const results=useMemo(()=>{
    const s=q.trim().toLowerCase();
    if(s.length<2) return [];
    return posts.filter(p=>(p.title+' '+p.excerpt+' '+catName(p.cat)).toLowerCase().includes(s)).slice(0,6);
  },[q]);
  const close=()=>{setOpen(false);setQ('');};
  return (
    <div className="headerSearch">
      <button type="button" className="iconBtn" aria-label="Search articles" aria-expanded={open}
        onClick={()=>open?close():setOpen(true)}>{open?'✕':'🔍'}</button>
      {open&&(
        <div className="searchPanel">
          <input ref={inputRef} value={q} onChange={e=>setQ(e.target.value)}
            onKeyDown={e=>{if(e.key==='Escape')close();}}
            placeholder="Search cat care guides…" aria-label="Search articles"/>
          {q.trim().length>=2&&(
            results.length? <ul className="searchResults">{results.map(p=>(
              <li key={p.slug}><Link href={`/${p.slug}`} onClick={close}>
                <span className="searchEmoji">{p.emoji}</span>
                <span><strong>{p.title}</strong><small>{catName(p.cat)} · {p.read}</small></span>
              </Link></li>))}</ul>
            : <p className="searchEmpty">No guides found for “{q}”. Try “litter” or “treats”.</p>
          )}
        </div>
      )}
    </div>
  );
}
