import {checkLogin,makeSession,COOKIE} from '@/lib/auth';
export async function POST(req){
  const {email,password}=await req.json().catch(()=>({}));
  if(!(await checkLogin(email,password)))
    return Response.json({error:'Wrong email or password.'},{status:401});
  const res=Response.json({ok:true});
  res.headers.append('Set-Cookie',
    `${COOKIE}=${makeSession()}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7*24*3600}`+
    (process.env.NODE_ENV==='production'?'; Secure':''));
  return res;
}
