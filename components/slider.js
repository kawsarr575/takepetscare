'use client';
import {useEffect,useRef,useState} from 'react';
import {Card} from '@/components/ui';

/* Related guides slider: 3 visible on desktop, slides 1 at a time, auto every 3.5s. */
export default function RelatedSlider({posts}){
  const [index,setIndex]=useState(0);
  const [paused,setPaused]=useState(false);
  const max=Math.max(0,posts.length-3);
  const timer=useRef(null);
  useEffect(()=>{
    if(paused||max===0) return;
    timer.current=setInterval(()=>setIndex(i=>(i>=max?0:i+1)),3500);
    return ()=>clearInterval(timer.current);
  },[paused,max]);
  const go=d=>setIndex(i=>{const n=i+d; return n<0?max:n>max?0:n;});
  return (
    <div className="slider" onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)}>
      <div className="sliderViewport">
        <div className="sliderTrack" style={{'--i':index}}>
          {posts.map(p=><div className="slide" key={p.slug}><Card p={p}/></div>)}
        </div>
      </div>
      <div className="sliderControls">
        <button type="button" className="sliderArrow" onClick={()=>go(-1)} aria-label="Previous related guides">&#8592;</button>
        <div className="sliderDots">
          {Array.from({length:max+1}).map((_,i)=>(
            <button key={i} type="button" className={i===index?'dot active':'dot'} onClick={()=>setIndex(i)} aria-label={`Go to slide ${i+1}`}/>
          ))}
        </div>
        <button type="button" className="sliderArrow" onClick={()=>go(1)} aria-label="Next related guides">&#8594;</button>
      </div>
    </div>
  );
}
