import {requireAdmin} from '@/lib/auth';
const guard=async fn=>{try{await requireAdmin();return await fn();}catch(e){return Response.json({error:e.message},{status:e.status||500});}};

import {getAnalytics} from '@/lib/store';
export const GET=()=>guard(async()=>Response.json({analytics:await getAnalytics()}));
