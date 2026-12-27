'use client';
import {useEffect} from 'react';
/* Smooth FAQ accordion: <details> toggles abruptly, so animate the
   answer height on open AND close. Content stays in the DOM (SEO),
   first item starts open, reduced-motion users get instant toggle. */
export default function FaqEnhance(){
  useEffect(()=>{
    if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const items=[...document.querySelectorAll('.faqItem')];
    const cleanups=items.map(item=>{
      const summary=item.querySelector('summary');
      const answer=item.querySelector('.faqAnswer');
      if(!summary||!answer) return ()=>{};
      let anim=null;
      const onClick=e=>{
        e.preventDefault();
        if(anim) anim.cancel();
        const dur=340,ease='cubic-bezier(.4,0,.2,1)';
        if(item.open){
          const h=answer.scrollHeight;
          anim=answer.animate(
            [{height:h+'px',opacity:1},{height:'0px',opacity:0}],
            {duration:dur,easing:ease});
          answer.style.overflow='hidden';
          anim.onfinish=()=>{item.open=false;answer.style.overflow='';anim=null;};
        }else{
          item.open=true;
          const h=answer.scrollHeight;
          answer.style.overflow='hidden';
          anim=answer.animate(
            [{height:'0px',opacity:0},{height:h+'px',opacity:1}],
            {duration:dur,easing:ease});
          anim.onfinish=()=>{answer.style.overflow='';anim=null;};
        }
      };
      summary.addEventListener('click',onClick);
      return ()=>summary.removeEventListener('click',onClick);
    });
    return ()=>cleanups.forEach(fn=>fn());
  },[]);
  return null;
}
