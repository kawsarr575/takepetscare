import {requireAdmin} from '@/lib/auth';
import {slugify} from '@/lib/store';
import {dbQuery} from '@/lib/db';
import {clientIp,rateHit,tooMany} from '@/lib/security';

/* Image upload -> public/uploads/ (served at /uploads/<file>).
   TODO (DB/hosting step): keep uploads outside the build folder on Hosteria. */
const OK={'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp','image/gif':'.gif','image/avif':'.avif'};
export async function POST(req){
  try{await requireAdmin();}
  catch(e){return Response.json({error:e.message},{status:401});}
  const retry=rateHit(`upload:${clientIp(req)}`,30,60*60*1000);
  if(retry) return tooMany(retry);
  const form=await req.formData().catch(()=>null);
  const file=form?.get('file');
  if(!file||typeof file==='string')
    return Response.json({error:'No file uploaded.'},{status:400});
  const ext=OK[file.type];
  if(!ext) return Response.json({error:'Only JPG, PNG, WebP, GIF or AVIF images.'},{status:400});
  if(file.size>5*1024*1024)
    return Response.json({error:'Image must be under 5 MB.'},{status:400});
  const buf=Buffer.from(await file.arrayBuffer());
  /* Verify magic bytes match the claimed type (no renamed scripts/SVG). */
  const magic={
    '.jpg':b=>b[0]===0xff&&b[1]===0xd8&&b[2]===0xff,
    '.png':b=>b.subarray(0,8).equals(Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a])),
    '.gif':b=>b.subarray(0,4).toString()==='GIF8',
    '.webp':b=>b.subarray(0,4).toString()==='RIFF'&&b.subarray(8,12).toString()==='WEBP',
    '.avif':b=>b.subarray(4,8).toString()==='ftyp'&&/avif|avis/.test(b.subarray(8,16).toString()),
  }[ext];
  if(!magic||buf.length<12||!magic(buf))
    return Response.json({error:'File content does not match an allowed image type.'},{status:400});
  const name=`${slugify(file.name.replace(/\.[^.]+$/,''))||'image'}-${Date.now()}${ext}`;
  const r=await dbQuery('INSERT INTO images (filename,mime,content,size) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE mime=VALUES(mime),content=VALUES(content),size=VALUES(size)',[name,file.type,buf,buf.length]);
  if(r===null) return Response.json({error:'Database unavailable — image not saved.'},{status:503});
  return Response.json({ok:true,url:`/api/image/${name}`});
}
