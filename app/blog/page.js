import {publicPosts} from '@/lib/posts';

export const revalidate=60;
import Archive from '@/components/archive';
import {slimPost} from '@/lib/site';

export const metadata={title:'Pet Care Tips — Take Pets Care'};

export default async function Blog(){
  return <Archive
    crumbs={[{label:'Home',href:'/'},{label:'Blog'}]}
    eyebrow="Blog" title="Pet Care Tips"
    lead="Litter, feeding, behavior and everyday health for indoor cats."
    list={(await publicPosts()).map(slimPost)} base="/blog" page={1}/>;
}
