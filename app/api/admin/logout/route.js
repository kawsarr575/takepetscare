import {COOKIE} from '@/lib/auth';
export async function POST(){
  const res=Response.json({ok:true});
  res.headers.append('Set-Cookie',`${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`+
    (process.env.NODE_ENV==='production'?'; Secure':''));
  return res;
}
