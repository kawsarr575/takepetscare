'use client';
import {usePathname} from 'next/navigation';
/* Hide the public header/footer inside /admin. */
export function Chrome({children}){
  const pathname=usePathname();
  if(pathname?.startsWith('/admin')) return null;
  return <>{children}</>;
}
