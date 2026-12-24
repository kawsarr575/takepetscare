import {resetPassword} from '@/lib/auth';
export async function POST(req){
  const {token,password}=await req.json().catch(()=>({}));
  if(!password||String(password).length<8)
    return Response.json({error:'Password must be at least 8 characters.'},{status:400});
  if(!(await resetPassword(token,password)))
    return Response.json({error:'This reset link is invalid or expired. Ask for a new one.'},{status:400});
  return Response.json({ok:true});
}
