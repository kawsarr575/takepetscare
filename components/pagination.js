import Link from 'next/link';

/* Numbered pagination with Prev/Next. Page 1 lives at `base`, page N at `${base}/page/N`. */
export const pageHref=(base,n)=>n<=1?base:`${base}/page/${n}`;

export default function Pagination({base,page,totalPages}){
  if(totalPages<=1) return null;
  const pages=Array.from({length:totalPages},(_,i)=>i+1);
  return (
    <nav className="pagination" aria-label="Pagination">
      {page>1
        ? <Link className="pageBtn" href={pageHref(base,page-1)} rel="prev">&larr; Prev</Link>
        : <span className="pageBtn disabled" aria-disabled="true">&larr; Prev</span>}
      {pages.map(n=>n===page
        ? <span key={n} className="pageNum active" aria-current="page">{n}</span>
        : <Link key={n} className="pageNum" href={pageHref(base,n)}>{n}</Link>)}
      {page<totalPages
        ? <Link className="pageBtn" href={pageHref(base,page+1)} rel="next">Next &rarr;</Link>
        : <span className="pageBtn disabled" aria-disabled="true">Next &rarr;</span>}
    </nav>
  );
}
