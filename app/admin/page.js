import {redirect} from 'next/navigation';
import {getAdmin} from '@/lib/auth';
import {AdminApp} from '@/components/admin';
export const dynamic='force-dynamic';
export const metadata={title:'Dashboard',robots:{index:false,follow:false}};
export default async function Admin(){
  const admin=await getAdmin();
  if(!admin) redirect('/admin/login');
  return <AdminApp email={admin.email}/>;
}
