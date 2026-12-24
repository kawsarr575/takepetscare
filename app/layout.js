import './globals.css';import {Header,Footer} from '@/components/ui';
export const metadata={title:'Take Pets Care — Indoor Cat Care, Made Simple',description:'Simple, vet-informed indoor cat care for apartment owners in the US, UK and Canada.'};
export default function RootLayout({children}){return <html lang="en"><body><Header/><main>{children}</main><Footer/></body></html>}
