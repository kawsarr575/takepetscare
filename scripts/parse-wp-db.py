#!/usr/bin/env python3
import gzip, json, re, sys, os
SQL=sys.argv[1]; OUT=sys.argv[2]
text=gzip.open(SQL,'rt',encoding='utf-8',errors='replace').read()

def parse_inserts(table):
    rows=[]
    # find INSERT INTO `table` (...) VALUES ...;
    for m in re.finditer(r"INSERT INTO `"+table+r"`\s*\(([^)]*)\)\s*VALUES\s*", text):
        cols=[c.strip().strip('`') for c in m.group(1).split(',')]
        i=m.end(); n=len(text)
        while i<n:
            if text[i]==';': break
            if text[i]=='(':
                vals=[]; i+=1
                while i<n:
                    # skip ws/comma
                    while i<n and text[i] in ' \t\r\n,': i+=1
                    if i<n and text[i]==')': i+=1; break
                    if text[i]=="'":
                        i+=1; buf=[]
                        while i<n:
                            c=text[i]
                            if c=='\\' and i+1<n:
                                nxt=text[i+1]
                                buf.append({'n':'\n','r':'\r','t':'\t','0':'\0'}.get(nxt,nxt)); i+=2
                            elif c=="'":
                                if i+1<n and text[i+1]=="'": buf.append("'"); i+=2
                                else: i+=1; break
                            else: buf.append(c); i+=1
                        vals.append(''.join(buf))
                    else:
                        j=i
                        while j<n and text[j] not in ',)': j+=1
                        v=text[i:j].strip(); i=j
                        vals.append(None if v.upper()=='NULL' else v)
                if vals: rows.append(dict(zip(cols,vals)))
            else: i+=1
    return rows

posts=parse_inserts('wpqo_posts')
postmeta=parse_inserts('wpqo_postmeta')
terms=parse_inserts('wpqo_terms')
tt=parse_inserts('wpqo_term_taxonomy')
rel=parse_inserts('wpqo_term_relationships')
print(f"posts rows {len(posts)} postmeta {len(postmeta)} terms {len(terms)} tt {len(tt)} rel {len(rel)}")

meta={}
for r in postmeta:
    meta.setdefault(r['post_id'],{})[r['meta_key']]=r['meta_value']
term_by_id={t['term_id']:t for t in terms}
tt_by_id={t['term_taxonomy_id']:t for t in tt}
cats_by_post={}
for r in rel:
    t=tt_by_id.get(r['term_taxonomy_id'])
    if t and t['taxonomy']=='category':
        term=term_by_id.get(t['term_id'])
        if term: cats_by_post.setdefault(r['object_id'],[]).append({'slug':term['slug'],'name':term['name']})

attachments={p['ID']:p for p in posts if p['post_type']=='attachment'}
published=[p for p in posts if p['post_type']=='post' and p['post_status']=='publish']
published.sort(key=lambda p:p['post_date'],reverse=True)
print(f"published posts {len(published)} attachments {len(attachments)}")

out=[]
for p in published:
    m=meta.get(p['ID'],{})
    thumb_id=m.get('_thumbnail_id')
    att=attachments.get(thumb_id) if thumb_id else None
    att_meta=meta.get(thumb_id,{}) if thumb_id else {}
    # RankMath meta keys vary
    out.append({
        'id':int(p['ID']),'slug':p['post_name'],'title':p['post_title'],
        'date':p['post_date'],'modified':p['post_modified'],'author_id':p['post_author'],
        'excerpt':p['post_excerpt'],'content':p['post_content'],
        'categories':cats_by_post.get(p['ID'],[]),
        'featured_image':{
            'attachment_id':int(thumb_id) if thumb_id else None,
            'file':att_meta.get('_wp_attached_file'),
            'alt':att_meta.get('_wp_attachment_image_alt') or (att['post_title'] if att else None),
            'title':att['post_title'] if att else None,
            'guid':att['guid'] if att else None,
        } if thumb_id else None,
        'seo':{
            'title':m.get('rank_math_title'),'description':m.get('rank_math_description'),
            'focus_keyword':m.get('rank_math_focus_keyword'),'canonical':m.get('rank_math_canonical_url'),
            'robots':m.get('rank_math_robots'),
        },
        'meta_keys':sorted(m.keys()),
    })

cats=[]
for t in tt:
    if t['taxonomy']=='category':
        term=term_by_id.get(t['term_id'])
        if term: cats.append({'slug':term['slug'],'name':term['name'],'description':t.get('description'),'count':t.get('count')})

os.makedirs(os.path.dirname(OUT),exist_ok=True)
json.dump({'generated_from':'takepetscare-db-backup-2026-12-23.sql.gz','post_count':len(out),'categories':cats,'posts':out},open(OUT,'w'),ensure_ascii=False,indent=1)
for p in out:
    print(p['id'],p['slug'],'|',','.join(c['slug'] for c in p['categories']),'| img:',(p['featured_image'] or {}).get('file'))
print("no featured:",[p['slug'] for p in out if not p['featured_image'] or not p['featured_image']['file']])
