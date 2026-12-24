'use client';
import {useState} from 'react';

export default function ShareButtons({title,slug}){
  const [copied,setCopied]=useState(false);
  const url=`https://takepetscare.com/${slug}`;
  const u=encodeURIComponent(url), t=encodeURIComponent(title);
  const links=[
    ['Facebook','#1877f2','f',`https://www.facebook.com/sharer/sharer.php?u=${u}`],
    ['X','#111827','X',`https://twitter.com/intent/tweet?url=${u}&text=${t}`],
    ['Pinterest','#e60023','P',`https://pinterest.com/pin/create/button/?url=${u}&description=${t}`],
    ['WhatsApp','#25d366','W',`https://wa.me/?text=${t}%20${u}`],
    ['Telegram','#229ed9','T',`https://t.me/share/url?url=${u}&text=${t}`],
    ['LinkedIn','#0a66c2','in',`https://www.linkedin.com/sharing/share-offsite/?url=${u}`],
    ['Reddit','#ff4500','R',`https://www.reddit.com/submit?url=${u}&title=${t}`],
    ['Email','#0f766e','@',`mailto:?subject=${t}&body=${u}`],
  ];
  async function copy(){
    try{ await navigator.clipboard.writeText(window.location.href); }
    catch{ const ta=document.createElement('textarea'); ta.value=window.location.href; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
    setCopied(true); setTimeout(()=>setCopied(false),2000);
  }
  return (
    <div className="shareBox">
      <span className="shareLabel">Share this guide</span>
      <div className="shareRow">
        {links.map(([name,color,icon,href])=>(
          <a key={name} className="shareBtn" href={href} target="_blank" rel="noopener noreferrer" aria-label={`Share on ${name}`} title={name}>
            <span className="shareIcon" style={{background:color}}>{icon}</span>{name}
          </a>
        ))}
        <button type="button" className="shareBtn copyBtn" onClick={copy} aria-label="Copy post link">
          <span className="shareIcon" style={{background:'#e2725b'}}>{copied?'✓':'⧉'}</span>{copied?'Link copied!':'Copy link'}
        </button>
      </div>
    </div>
  );
}
