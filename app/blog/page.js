import {posts} from '@/lib/posts';import {Card,Breadcrumbs} from '@/components/ui';
export const metadata={title:'Pet Care Tips — Take Pets Care'};
export default function Blog(){return <section className="wrap" style={{paddingTop:40}}><Breadcrumbs items={[{label:'Home',href:'/'},{label:'Blog'}]}/><div className="eyebrow">Blog</div><h1>Pet Care Tips</h1><p className="lead">Litter, feeding, behavior and everyday health for indoor cats.</p><div className="grid">{posts.map(p=><Card key={p.slug} p={p}/>)}</div></section>}
