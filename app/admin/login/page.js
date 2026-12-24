import {redirect} from 'next/navigation';
import {getAdmin} from '@/lib/auth';
import {LoginForm} from '@/components/admin';
export const dynamic='force-dynamic';
export const metadata={title:'Dashboard login',robots:{index:false,follow:false}};
export default async function Login(){
  if(await getAdmin()) redirect('/admin');
  return <div className="adminAuth"><LoginForm/></div>;
}
