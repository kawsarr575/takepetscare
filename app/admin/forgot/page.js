import {ForgotForm} from '@/components/admin';
export const metadata={title:'Forgot password',robots:{index:false,follow:false}};
export default function Forgot(){
  return <div className="adminAuth"><ForgotForm/></div>;
}
