import {SITE} from '@/lib/site';
export default function robots(){
  return {
    rules:[{userAgent:'*',allow:'/',disallow:['/admin','/api/','/*?category=']}],
    sitemap:`${SITE}/sitemap.xml`,
    host:SITE,
  };
}
