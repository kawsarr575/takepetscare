import './globals.css';
import {Fraunces,Plus_Jakarta_Sans} from 'next/font/google';
import {Header,Footer} from '@/components/header-footer';
import {Chrome} from '@/components/chrome';
import {SITE} from '@/lib/site';
import Analytics from '@/components/analytics';
import AdSense from '@/components/adsense';
import {getBranding} from '@/lib/branding';
export const revalidate=60;
const heading=Fraunces({subsets:['latin'],variable:'--font-heading',display:'swap'});
const body=Plus_Jakarta_Sans({subsets:['latin'],weight:['400','500','600','700','800'],variable:'--font-body',display:'swap'});
const metadata={
  metadataBase:new URL(SITE),
  title:{default:'Take Pets Care — Indoor Cat Care, Made Simple',template:'%s — Take Pets Care'},
  description:'Simple, vet-informed indoor cat care for apartment owners in the US, UK, Canada and Australia.',
  alternates:{canonical:'/',types:{'application/rss+xml':[{url:'/feed.xml',title:'Take Pets Care RSS'}]}},
  openGraph:{type:'website',siteName:'Take Pets Care',locale:'en_US',url:SITE,
    title:'Take Pets Care — Indoor Cat Care, Made Simple',
    description:'Simple, vet-informed indoor cat care for apartment owners in the US, UK, Canada and Australia.',
    images:[{url:'/images/og-default.svg',width:1200,height:630,alt:'Take Pets Care'}]},
  twitter:{card:'summary_large_image',title:'Take Pets Care — Indoor Cat Care, Made Simple',
    description:'Simple, vet-informed indoor cat care for apartment owners.',images:['/images/og-default.svg']},
  robots:{index:true,follow:true},
};
/* Favicon follows the admin Settings choice; /api/branding/favicon
   serves the uploaded file or the built-in default, and the ?v=
   version changes on every upload/reset (layout is revalidated then). */
export async function generateMetadata(){
  const branding=await getBranding().catch(()=>null);
  return {...metadata,icons:{
    icon:[
      {url:branding?.favicon?.url||'/api/branding/favicon'},
      {url:'/icon-192.png',sizes:'192x192',type:'image/png'},
      {url:'/icon-512.png',sizes:'512x512',type:'image/png'},
    ],
    apple:[{url:'/apple-touch-icon.png',sizes:'180x180',type:'image/png'}],
  }};
}
const themeScript=`try{var t=localStorage.getItem('tpc-theme');if(!t)t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme='light';}`;
const websiteLd={'@context':'https://schema.org','@type':'WebSite',name:'Take Pets Care',url:SITE,
  publisher:{'@type':'Organization',name:'Take Pets Care',logo:{'@type':'ImageObject',url:SITE+'/api/branding/logo'}}};
export default function RootLayout({children}){
  return <html lang="en" className={`${heading.variable} ${body.variable}`} suppressHydrationWarning>
    <head><script dangerouslySetInnerHTML={{__html:themeScript}}/></head>
    <body>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(websiteLd)}}/>
      <Analytics/><Chrome><Header/></Chrome><AdSense placement="header"/><main>{children}</main><AdSense placement="footer"/><Chrome><Footer/></Chrome>
    </body></html>
}
