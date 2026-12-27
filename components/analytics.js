'use client';
import {useEffect} from 'react';
import {usePathname} from 'next/navigation';
import Script from 'next/script';

const GA_ID=process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

export default function Analytics(){
  const path=usePathname();
  useEffect(()=>{
    if(path)fetch('/api/analytics',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({path}),keepalive:true}).catch(()=>{});
    if(GA_ID&&path&&typeof window!=='undefined'&&typeof window.gtag==='function'){
      window.gtag('config',GA_ID,{page_path:path});
    }
  },[path]);
  if(!GA_ID) return null;
  return <>
    <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive"/>
    <Script id="ga4-init" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${GA_ID}');`}</Script>
  </>;
}
