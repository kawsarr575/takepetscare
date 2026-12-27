import {revalidatePath} from 'next/cache';
import {requireAdmin} from '@/lib/auth';
import {clientIp,rateHit,tooMany} from '@/lib/security';
import {BRANDING_KINDS,brandingExt,getBranding,resetBranding,
  saveBranding,validateBrandingFile} from '@/lib/branding';

/* Logo/favicon upload + reset (admin Settings tab). CSRF origin checks
   run in middleware for every state-changing /api request. */
async function guard(req){
  try{await requireAdmin();}
  catch(e){return Response.json({error:e.message},{status:401});}
  const retry=rateHit(`branding:${clientIp(req)}`,30,60*60*1000);
  if(retry) return tooMany(retry);
  return null;
}
export async function POST(req){
  const blocked=await guard(req); if(blocked) return blocked;
  const form=await req.formData().catch(()=>null);
  const kind=String(form?.get('kind')||'');
  const file=form?.get('file');
  if(!BRANDING_KINDS[kind]||!file||typeof file==='string')
    return Response.json({error:'Choose a logo or favicon file to upload.'},{status:400});
  const buf=Buffer.from(await file.arrayBuffer());
  const problem=validateBrandingFile(kind,file,buf);
  if(problem) return Response.json({error:problem},{status:400});
  const branding=await saveBranding(kind,brandingExt(kind,file.type),buf);
  /* Header/footer/metadata are prerendered; refresh them site-wide. */
  revalidatePath('/','layout');
  return Response.json({ok:true,branding});
}
export async function DELETE(req){
  const blocked=await guard(req); if(blocked) return blocked;
  const kind=new URL(req.url).searchParams.get('kind')||'';
  if(!BRANDING_KINDS[kind])
    return Response.json({error:'Unknown branding item.'},{status:400});
  const branding=await resetBranding(kind);
  revalidatePath('/','layout');
  return Response.json({ok:true,branding});
}
export async function GET(req){
  const blocked=await guard(req); if(blocked) return blocked;
  return Response.json({branding:await getBranding()});
}
