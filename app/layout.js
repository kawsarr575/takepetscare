import './globals.css';
import {Fraunces,Plus_Jakarta_Sans} from 'next/font/google';
import {Header,Footer} from '@/components/ui';
const heading=Fraunces({subsets:['latin'],variable:'--font-heading',display:'swap'});
const body=Plus_Jakarta_Sans({subsets:['latin'],weight:['400','500','600','700','800'],variable:'--font-body',display:'swap'});
export const metadata={title:'Take Pets Care — Indoor Cat Care, Made Simple',description:'Simple, vet-informed indoor cat care for apartment owners in the US, UK and Canada.'};
export default function RootLayout({children}){
  return <html lang="en" className={`${heading.variable} ${body.variable}`}><body><Header/><main>{children}</main><Footer/></body></html>
}
