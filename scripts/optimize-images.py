#!/usr/bin/env python3
import json, zipfile, io, os
from PIL import Image
ZIP='/home/hatch/workspace/backup-2026-12-23/takepetscare-files-backup-2026-12-23.zip'
DATA=json.load(open('/home/hatch/workspace/takepetscare-next/data/import-posts.json'))
OUT='/home/hatch/workspace/takepetscare-next/public/images'
os.makedirs(OUT,exist_ok=True)
z=zipfile.ZipFile(ZIP); names=set(z.namelist())
report=[]; tot_b=tot_a=0
for p in DATA['posts']:
    f=p['featured_image']['file']
    path=f"takepetscare.com/wp-content/uploads/{f}"
    if path not in names:
        # try uploads-webpc variant
        alt=f"takepetscare.com/wp-content/uploads-webpc/{f}.webp"
        if alt in names: path=alt
        else:
            report.append((p['slug'],f,None,None,'MISSING')); continue
    raw=z.read(path); before=len(raw)
    im=Image.open(io.BytesIO(raw)); im.load()
    orig=f"{im.width}x{im.height}"
    if im.mode in ('RGBA','LA','P'): im=im.convert('RGBA'); bg=Image.new('RGB',im.size,(255,248,240)); bg.paste(im,mask=im.split()[-1]); im=bg
    else: im=im.convert('RGB')
    if im.width>1200: im=im.resize((1200,round(im.height*1200/im.width)),Image.LANCZOS)
    dest=os.path.join(OUT,p['slug']+'.webp')
    im.save(dest,'WEBP',quality=75,method=6)
    after=os.path.getsize(dest); tot_b+=before; tot_a+=after
    p['featured_image']['optimized']={'path':f"/images/{p['slug']}.webp",'before_bytes':before,'after_bytes':after,'original_dimensions':orig,'dimensions':f"{im.width}x{im.height}"}
    report.append((p['slug'],orig,before,after,'ok'))
json.dump(DATA,open('/home/hatch/workspace/takepetscare-next/data/import-posts.json','w'),ensure_ascii=False,indent=1)
for slug,orig,b,a,st in report:
    if st=='ok': print(f"{slug:70s} {orig:12s} {b/1024:8.0f}KB -> {a/1024:6.0f}KB  (-{100-a*100//b}%)")
    else: print(slug,st,orig)
print(f"\nTOTAL {len([r for r in report if r[4]=='ok'])}/45  before {tot_b/1024/1024:.2f}MB after {tot_a/1024/1024:.2f}MB saved {(tot_b-tot_a)/1024/1024:.2f}MB ({100-tot_a*100//max(tot_b,1)}%) avg after {tot_a//max(len(report),1)//1024}KB")
