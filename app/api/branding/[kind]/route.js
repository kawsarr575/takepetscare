import {BRANDING_KINDS,readBrandingFile} from '@/lib/branding';

/* Serves the current logo/favicon: the admin's upload from
   data/branding/ when set, otherwise the built-in default. The HTML
   always points here (with a ?v= version after each change), so a new
   upload shows up without a redeploy. */
export async function GET(req,{params}){
  const {kind}=await params;
  if(!BRANDING_KINDS[kind])
    return Response.json({error:'Not found.'},{status:404});
  try{
    const {buf,type}=await readBrandingFile(kind);
    return new Response(buf,{headers:{
      'Content-Type':type,
      'Cache-Control':'public, max-age=3600',
      'X-Content-Type-Options':'nosniff',
      /* Uploaded SVGs must never run script in the site's origin. */
      'Content-Security-Policy':"default-src 'none'; sandbox",
    }});
  }catch{
    return Response.json({error:'Not found.'},{status:404});
  }
}
