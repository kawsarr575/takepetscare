'use client';import {useRef,useState} from 'react';
export default function Newsletter(){const [email,setEmail]=useState('');const [website,setWebsite]=useState('');const [msg,setMsg]=useState('');
 const started=useRef(Date.now());
 const submit=async e=>{e.preventDefault();setMsg('Subscribing…');
  const r=await fetch('/api/newsletter',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,source:'homepage',website,elapsed:Date.now()-started.current})});
  const d=await r.json().catch(()=>({}));setMsg(r.ok?'Thanks! You are subscribed.':d.error||'Something went wrong.');if(r.ok)setEmail('');};
 return <form className="newsForm" onSubmit={submit}>
  <input type="email" required maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} placeholder="Your email address" aria-label="Email address"/>
  <input name="website" value={website} onChange={e=>setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" style={{display:'none'}} aria-hidden="true"/>
  <button>Subscribe</button>{msg&&<p className="newsMsg" role="status">{msg}</p>}</form>;}
