'use client';
import Image from 'next/image';
import {useEffect,useRef,useState} from 'react';
import {postImage,postImageFallback} from '@/lib/posts';

/* Featured image with fallback: try the real .webp photo, and if it is
   missing (404, e.g. fresh local clone before images are uploaded)
   swap to the .svg placeholder instead of showing a broken image. */
export default function PostImage({post,alt,...props}){
  const fallback=postImageFallback(post);
  const [src,setSrc]=useState(()=>postImage(post));
  const ref=useRef(null);
  useEffect(()=>{setSrc(postImage(post));},[post.slug]);
  /* The webp may already have errored before hydration attached onError. */
  useEffect(()=>{
    const img=ref.current;
    if(img&&img.complete&&img.naturalWidth===0&&src!==fallback) setSrc(fallback);
  },[src,fallback]);
  return <Image ref={ref} src={src} alt={alt||post.title} {...props}
    onError={()=>{if(src!==fallback) setSrc(fallback);}}/>;
}
