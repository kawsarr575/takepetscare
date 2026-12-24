import {posts} from '@/lib/posts';
import Archive from '@/components/archive';

export const metadata={title:'Pet Care Tips — Take Pets Care'};

export default function Blog(){
  return <Archive
    crumbs={[{label:'Home',href:'/'},{label:'Blog'}]}
    eyebrow="Blog" title="Pet Care Tips"
    lead="Litter, feeding, behavior and everyday health for indoor cats."
    list={posts} base="/blog" page={1}/>;
}
