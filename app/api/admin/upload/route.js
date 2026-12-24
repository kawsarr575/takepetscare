import {promises as fs} from 'fs';
import path from 'path';
import {requireAdmin} from '@/lib/auth';
import {slugify} from '@/lib/store';

/* Image upload -> public/uploads/ (served at /uploads/<file>).
   TODO (DB/hosting step): keep uploads outside the build folder on Hosteria. */
const OK={'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp','image/gif':'.gif','image/avif':'.avif'};
export async function POST(req){
  try{await requireAdmin();}
  catch(e){return Response.json({error:e.message},{status:401});}
  const form=await req.formData().catch(()=>null);
  const file=form?.get('file');
  if(!file||typeof file==='string')
    return Response.json({error:'No file uploaded.'},{status:400});
  const ext=OK[file.type];
  if(!ext) return Response.json({error:'Only JPG, PNG, WebP, GIF or AVIF images.'},{status:400});
  if(file.size>5*1024*1024)
    return Response.json({error:'Image must be under 5 MB.'},{status:400});
  const name=`${slugify(file.name.replace(/\.[^.]+$/,''))||'image'}-${Date.now()}${ext}`;
  const dir=path.join(process.cwd(),'public','uploads');
  await fs.mkdir(dir,{recursive:true});
  await fs.writeFile(path.join(dir,name),Buffer.from(await file.arrayBuffer()));
  return Response.json({ok:true,url:`/uploads/${name}`});
}
