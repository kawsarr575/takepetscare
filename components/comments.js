'use client';
import {useEffect,useRef,useState} from 'react';

/* Comments UI. Honeypot "website" field is hidden from humans; bots fill it
   and the API silently drops the submission. */
export default function Comments({slug}){
  const [comments,setComments]=useState([]);
  const [name,setName]=useState('');
  const [text,setText]=useState('');
  const [website,setWebsite]=useState('');
  const [status,setStatus]=useState('');
  const [busy,setBusy]=useState(false);
  const started=useRef(Date.now());

  useEffect(()=>{
    fetch(`/api/comments?slug=${encodeURIComponent(slug)}`)
      .then(r=>r.json()).then(d=>setComments(d.comments||[])).catch(()=>{});
  },[slug]);

  async function submit(e){
    e.preventDefault(); setBusy(true); setStatus('');
    try{
      const r=await fetch('/api/comments',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({slug,name,text,website,elapsed:Date.now()-started.current})});
      const d=await r.json();
      if(!r.ok){ setStatus(d.error||'Something went wrong.'); }
      else{
        setText(''); setStatus('Thanks! Your comment was received and will appear after moderation.');
        started.current=Date.now();
      }
    }catch{ setStatus('Could not post right now. Please try again.'); }
    setBusy(false);
  }

  return (
    <section className="comments" aria-label="Comments">
      <h2>Comments ({comments.length})</h2>
      {comments.length===0
        ? <p className="commentEmpty">No comments yet — be the first to share what worked for your cat.</p>
        : <ul className="commentList">{comments.map((c,i)=>(
            <li key={i}><strong>{c.name}</strong>
              <small>{new Date(c.date).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})}</small>
              <p>{c.text}</p></li>))}</ul>}
      <form className="commentForm" onSubmit={submit}>
        <label>Your name<input value={name} onChange={e=>setName(e.target.value)} required maxLength={60} placeholder="e.g. Sarah M."/></label>
        <label>Your comment<textarea value={text} onChange={e=>setText(e.target.value)} required maxLength={1000} rows={4} placeholder="Share your experience or ask a question…"/></label>
        <label className="honeypot" aria-hidden="true">Website
          <input value={website} onChange={e=>setWebsite(e.target.value)} tabIndex={-1} autoComplete="off"/></label>
        <button type="submit" className="btn" disabled={busy}>{busy?'Posting…':'Post Comment'}</button>
        {status&&<p className="commentStatus" role="status">{status}</p>}
      </form>
    </section>
  );
}
