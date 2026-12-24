'use client';
import {useEffect,useState} from 'react';

/* Dark mode toggle: persisted in localStorage, initial value set by inline
   script in app/layout.js (no flash). Falls back to prefers-color-scheme. */
export default function ThemeToggle(){
  const [theme,setTheme]=useState(null);
  useEffect(()=>{ setTheme(document.documentElement.dataset.theme||'light'); },[]);
  const toggle=()=>{
    const next=theme==='dark'?'light':'dark';
    document.documentElement.dataset.theme=next;
    try{localStorage.setItem('tpc-theme',next);}catch(e){}
    setTheme(next);
  };
  return <button type="button" className="iconBtn" onClick={toggle}
    aria-label={theme==='dark'?'Switch to light mode':'Switch to dark mode'}
    title={theme==='dark'?'Light mode':'Dark mode'}>{theme==='dark'?'☀️':'🌙'}</button>;
}
