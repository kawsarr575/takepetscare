import {Suspense} from 'react';
import {ResetForm} from '@/components/admin';
export const metadata={title:'Reset password',robots:{index:false,follow:false}};
export default function Reset(){
  return <div className="adminAuth"><Suspense><ResetForm/></Suspense></div>;
}
