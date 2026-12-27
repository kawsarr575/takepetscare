import {Card,Breadcrumbs} from '@/components/ui';
import Pagination from '@/components/pagination';
import {pageSlice,totalPagesFor,slimPost} from '@/lib/site';

/* Shared blog/category archive: grid of 6 + numbered pagination. */
export default function Archive({crumbs,eyebrow,title,lead,list,base,page=1,emptyText}){
  const totalPages=totalPagesFor(list);
  const shown=pageSlice(list,page);
  return (
    <section className="wrap archive" style={{paddingTop:40}}>
      <Breadcrumbs items={crumbs}/>
      <div className="eyebrow">{eyebrow}</div>
      <h1>{title}</h1>
      <p className="lead">{lead}</p>
      <div className="grid">
        {shown.length?shown.map(p=><Card key={p.slug} p={slimPost(p)}/>):<p>{emptyText||'Guides coming soon.'}</p>}
      </div>
      <Pagination base={base} page={page} totalPages={totalPages}/>
    </section>
  );
}
