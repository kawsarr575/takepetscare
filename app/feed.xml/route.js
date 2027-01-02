import {publicPosts,SITE,isoDate,catName} from '@/lib/posts';
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
export async function GET(){
  const items=(await publicPosts()).map(p=>`    <item>
      <title>${esc(p.title)}</title>
      <link>${SITE}/${p.slug}</link>
      <guid isPermaLink="true">${SITE}/${p.slug}</guid>
      <description>${esc(p.excerpt)}</description>
      <category>${esc(catName(p.cat))}</category>
      <pubDate>${new Date(p.publishAt||isoDate(p)).toUTCString()}</pubDate>
    </item>`).join('\n');
  const xml=`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Take Pets Care</title>
    <link>${SITE}</link>
    <atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml"/>
    <description>Simple, vet-informed indoor cat care for apartment owners.</description>
    <language>en-us</language>
${items}
  </channel>
</rss>`;
  return new Response(xml,{headers:{'Content-Type':'application/rss+xml; charset=utf-8','Cache-Control':'public, max-age=60'}});
}
