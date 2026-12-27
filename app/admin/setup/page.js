import {Suspense} from 'react';
import Link from 'next/link';
import {setupStatus} from '@/lib/auth';
import {SetupForm,SetupNotice} from '@/components/admin';
export const dynamic='force-dynamic';
export const metadata={title:'Set up admin account',robots:{index:false,follow:false}};
export default async function Setup(){
  const {configured,setupEnabled}=await setupStatus();
  if(configured) return <div className="adminAuth">
    <SetupNotice title="Setup already completed"
      sub="The admin account for this site has already been created. This one-time setup page is now closed.">
      <p className="authLinks"><Link href="/admin/login">Go to dashboard login</Link></p>
    </SetupNotice></div>;
  if(!setupEnabled) return <div className="adminAuth">
    <SetupNotice title="Setup is not enabled"
      sub="Admin setup is not currently enabled on this site. If you were given a setup link, it may have expired — ask for a new one.">
      <p className="authLinks"><Link href="/">Back to website</Link></p>
    </SetupNotice></div>;
  return <div className="adminAuth"><Suspense><SetupForm/></Suspense></div>;
}
