'use client';
import {useRef,useState,useEffect} from 'react';
import Link from 'next/link';

/* Header search: queries /api/search (public posts only), so scheduled
   posts stay hidden until their publish time. */
export default function HeaderSearch(){
  const [open,setOpen]=useState(false);
  const [q,setQ]=useState('');
  const [results,setResults]=useState([]);
  const inputRef=useRef(null);
  useEffect(()=>{ if(open) inputRef.current?.focus(); },[open]);
  useEffect(()=>{
    const s=q.trim();
    if(s.length<2){setResults([]);return;}
    const ctrl=new AbortController();
    const t=setTimeout(()=>{
      fetch(`/api/search?q=${encodeURIComponent(s)}`,{signal:ctrl.signal})
        .then(r=>r.ok?r.json():{results:[]})
        .then(d=>setResults(d.results||[]))
        .catch(()=>{});
    },200);
    return ()=>{clearTimeout(t);ctrl.abort();};
  },[q]);
  const close=()=>{setOpen(false);setQ('');setResults([]);};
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
                <span><strong>{p.title}</strong><small>{p.category} · {p.read}</small></span>
              </Link></li>))}</ul>
            : <p className="searchEmpty">No guides found for “{q}”. Try “litter” or “treats”.</p>
          )}
        </div>
      )}
    </div>
  );
}
