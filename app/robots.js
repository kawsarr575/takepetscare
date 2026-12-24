import {SITE} from '@/lib/posts';
export default function robots(){
  return {
    rules:[{userAgent:'*',allow:'/',disallow:['/api/','/*?category=']}],
    sitemap:`${SITE}/sitemap.xml`,
    host:SITE,
  };
}
