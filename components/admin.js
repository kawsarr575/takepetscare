'use client';
import {useEffect,useMemo,useState} from 'react';
import {useRouter,useSearchParams} from 'next/navigation';
import Link from 'next/link';
import RichEditor from './rich-editor';

const api=async(url,opts={})=>{
  const res=await fetch(url,{headers:{'Content-Type':'application/json'},...opts});
  const data=await res.json().catch(()=>({}));
  if(!res.ok) throw new Error(data.error||'Something went wrong.');
  return data;
};

/* ---------- inline SVG icons (no emoji, no icon font) ---------- */
const I={
  grid:<><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/></>,
  post:<><path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h8M9 17h8"/></>,
  folder:<><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></>,
  chat:<><path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z"/><path d="M8 11h8M8 14h5"/></>,
  image:<><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M3 18l5-5 4 4 3-3 6 6"/></>,
  gear:<><circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.5 4.5l2 2M17.5 17.5l2 2M19.5 4.5l-2 2M6.5 17.5l-2 2"/></>,
  search:<><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></>,
  plus:<path d="M12 5v14M5 12h14"/>,
  edit:<><path d="M16 4l4 4L8 20H4v-4z"/></>,
  trash:<><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></>,
  eye:<><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></>,
  logout:<><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></>,
  check:<path d="M4 12.5l5 5L20 6.5"/>,
  clock:<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  menu:<path d="M4 7h16M4 12h16M4 17h16"/>,
  external:<><path d="M14 4h6v6M20 4L10 14M9 5H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-4"/></>,
  copy:<><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></>,
  upload:<><path d="M12 16V4M6 10l6-6 6 6M4 20h16"/></>,
};
const Icon=({n,s=19})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{I[n]}</svg>;

function LogoMark({size=40}){
  return <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="Take Pets Care logo">
    <rect width="48" height="48" rx="13" fill="#0f766e"/>
    <g fill="#fff7ed">
      <path d="M14 20 L15.5 10 L22 16 Z"/><path d="M34 20 L32.5 10 L26 16 Z"/>
      <ellipse cx="24" cy="27" rx="11" ry="9.5"/>
      <circle cx="20" cy="26" r="1.7" fill="#0b3b36"/><circle cx="28" cy="26" r="1.7" fill="#0b3b36"/>
      <path d="M22.6 30.5 Q24 32 25.4 30.5" stroke="#0b3b36" strokeWidth="1.6" fill="none" strokeLinecap="round"/>
    </g>
    <circle cx="40" cy="8" r="3.6" fill="#e2725b"/>
  </svg>;
}

/* ---------- auth pages (polished split panel) ---------- */
function AuthShell({title,sub,children}){
  return <div className="authWrap">
    <aside className="authSide">
      <div className="authBrand"><LogoMark size={46}/><div><strong>Take Pets Care</strong><small>INDOOR CAT CARE, MADE SIMPLE</small></div></div>
      <div className="authPitch">
        <h2>Welcome back.</h2>
        <p>Manage posts, categories, comments and media for your indoor cat care guides — all in one place.</p>
        <ul>
          <li><Icon n="check" s={16}/> Publish &amp; schedule guides</li>
          <li><Icon n="check" s={16}/> SEO title &amp; description per post</li>
          <li><Icon n="check" s={16}/> Comment moderation with spam protection</li>
        </ul>
      </div>
      <p className="authFoot">Admin area · takepetscare.com</p>
    </aside>
    <main className="authMain">
      <div className="authCard">
        <div className="authCardLogo"><LogoMark size={44}/></div>
        <h1>{title}</h1>
        {sub&&<p className="adminMuted">{sub}</p>}
        {children}
      </div>
    </main>
  </div>;
}

export function LoginForm(){
  const router=useRouter();
  const [email,setEmail]=useState('');const [password,setPassword]=useState('');
  const [error,setError]=useState('');const [busy,setBusy]=useState(false);
  const [show,setShow]=useState(false);
  const submit=async e=>{e.preventDefault();setBusy(true);setError('');
    try{await api('/api/admin/login',{method:'POST',body:JSON.stringify({email,password})});
      router.push('/admin');router.refresh();}
    catch(err){setError(err.message);}setBusy(false);};
  return <AuthShell title="Dashboard login" sub="Sign in with your admin email and password.">
    <form className="authForm" onSubmit={submit}>
      <label>Email address
        <input type="email" required value={email} onChange={e=>setEmail(e.target.value)} autoComplete="username" placeholder="you@example.com"/></label>
      <label>Password
        <span className="pwWrap">
          <input type={show?'text':'password'} required value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password" placeholder="Your password"/>
          <button type="button" className="pwToggle" onClick={()=>setShow(!show)}>{show?'Hide':'Show'}</button>
        </span></label>
      {error&&<p className="adminError" role="alert">{error}</p>}
      <button className="adminBtn wide" disabled={busy}>{busy?'Signing in…':'Sign in to dashboard'}</button>
      <p className="authLinks"><Link href="/admin/forgot">Forgot password?</Link><span aria-hidden="true">·</span><Link href="/">Back to website</Link></p>
    </form>
  </AuthShell>;
}

export function ForgotForm(){
  const [email,setEmail]=useState('');const [msg,setMsg]=useState('');
  const [demoLink,setDemoLink]=useState('');const [busy,setBusy]=useState(false);
  const submit=async e=>{e.preventDefault();setBusy(true);
    try{const d=await api('/api/admin/forgot',{method:'POST',body:JSON.stringify({email})});
      setMsg(d.message);setDemoLink(d.demoLink||'');}
    catch(err){setMsg(err.message);}setBusy(false);};
  return <AuthShell title="Forgot password" sub="Enter the admin email. We will email you a reset link (valid 1 hour).">
    <form className="authForm" onSubmit={submit}>
      <label>Email address<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label>
      {msg&&<p className="adminOk">{msg}</p>}
      {demoLink&&<p className="adminMuted">Demo mode (no SMTP yet): <a href={demoLink}>open reset link</a></p>}
      <button className="adminBtn wide" disabled={busy}>{busy?'Sending…':'Email me a reset link'}</button>
      <p className="authLinks"><Link href="/admin/login">Back to login</Link></p>
    </form>
  </AuthShell>;
}

export function ResetForm(){
  const params=useSearchParams();const router=useRouter();
  const token=params.get('token')||'';
  const [password,setPassword]=useState('');const [confirm,setConfirm]=useState('');
  const [error,setError]=useState('');const [done,setDone]=useState(false);
  const submit=async e=>{e.preventDefault();setError('');
    if(password!==confirm){setError('Passwords do not match.');return;}
    try{await api('/api/admin/reset',{method:'POST',body:JSON.stringify({token,password})});
      setDone(true);setTimeout(()=>router.push('/admin/login'),1200);}
    catch(err){setError(err.message);}};
  if(!token) return <AuthShell title="Reset password">
    <p className="adminError">No reset token in this link.</p>
    <p className="authLinks"><Link href="/admin/forgot">Ask for a new reset link</Link></p></AuthShell>;
  return <AuthShell title="Set a new password" sub="Choose a strong password, at least 12 characters.">
    <form className="authForm" onSubmit={submit}>
      <label>New password<input type="password" required minLength={12} value={password} onChange={e=>setPassword(e.target.value)} autoComplete="new-password"/></label>
      <label>Confirm password<input type="password" required value={confirm} onChange={e=>setConfirm(e.target.value)} autoComplete="new-password"/></label>
      {error&&<p className="adminError" role="alert">{error}</p>}
      {done&&<p className="adminOk">Password changed. Taking you to login…</p>}
      <button className="adminBtn wide">Save new password</button>
    </form>
  </AuthShell>;
}

export function SetupNotice({title,sub,children}){
  return <AuthShell title={title} sub={sub}>{children}</AuthShell>;
}

/* One-time admin setup: the owner picks their own email + password.
   The token comes from the setup link (?token=...) and is sent to the
   API, which only accepts it while no admin exists yet. */
export function SetupForm(){
  const params=useSearchParams();
  const token=params.get('token')||'';
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');const [confirm,setConfirm]=useState('');
  const [error,setError]=useState('');const [busy,setBusy]=useState(false);
  const [done,setDone]=useState(false);const [show,setShow]=useState(false);
  const submit=async e=>{e.preventDefault();setError('');
    if(password!==confirm){setError('Passwords do not match.');return;}
    setBusy(true);
    try{await api('/api/admin/setup',{method:'POST',body:JSON.stringify({email,password,token})});
      setDone(true);}
    catch(err){setError(err.message);}setBusy(false);};
  if(done) return <AuthShell title="Admin account created"
    sub="Your admin account is ready. Keep your password somewhere safe — you will need it to sign in.">
    <p className="adminOk">Setup complete. This setup link no longer works.</p>
    <p className="authLinks"><Link href="/admin/login">Go to dashboard login</Link></p>
  </AuthShell>;
  if(!token) return <AuthShell title="Set up admin account">
    <p className="adminError">This setup link is missing its token. Open the full link you were given.</p>
    <p className="authLinks"><Link href="/">Back to website</Link></p></AuthShell>;
  return <AuthShell title="Set up admin account"
    sub="Choose the email and password you will use to sign in to the dashboard. This page works only once.">
    <form className="authForm" onSubmit={submit}>
      <label>Email address
        <input type="email" required value={email} onChange={e=>setEmail(e.target.value)} autoComplete="username" placeholder="you@example.com"/></label>
      <label>Password (at least 12 characters)
        <span className="pwWrap">
          <input type={show?'text':'password'} required minLength={12} value={password} onChange={e=>setPassword(e.target.value)} autoComplete="new-password" placeholder="Choose a strong password"/>
          <button type="button" className="pwToggle" onClick={()=>setShow(!show)}>{show?'Hide':'Show'}</button>
        </span></label>
      <label>Confirm password
        <input type={show?'text':'password'} required value={confirm} onChange={e=>setConfirm(e.target.value)} autoComplete="new-password" placeholder="Type it again"/></label>
      {error&&<p className="adminError" role="alert">{error}</p>}
      <button className="adminBtn wide" disabled={busy}>{busy?'Creating account…':'Create admin account'}</button>
    </form>
  </AuthShell>;
}

/* ---------- dashboard ---------- */
const blank={title:'',slug:'',category:'health-and-wellness',excerpt:'',content:'',
  featured:'',alt:'',seoTitle:'',seoDescription:'',status:'draft',scheduledAt:'',publishAt:'',
  primaryKeyword:'',secondaryKeywords:'',searchIntent:'',researchNotes:''};
/* Secondary keywords are stored as an array; the editor edits them as
   one comma-separated field. */
const editForm=p=>({...blank,...p,originalSlug:p.slug,
  publishAt:p.publishAt||p.scheduledAt||'',scheduledAt:p.publishAt||p.scheduledAt||'',
  secondaryKeywords:Array.isArray(p.secondaryKeywords)
    ?p.secondaryKeywords.join(', '):(p.secondaryKeywords||'')});
const isFutureScheduled=p=>p.status==='scheduled'&&
  (p.publishAt||p.scheduledAt)&&new Date(p.publishAt||p.scheduledAt)>new Date();
const displayStatus=p=>p.status==='scheduled'&&!isFutureScheduled(p)?'published':p.status;
const NAV=[
  ['dashboard','Dashboard','grid'],
  ['posts','Posts','post'],
  ['categories','Categories','folder'],
  ['comments','Comments','chat'],
  ['media','Media','image'],
  ['subscribers','Subscribers','chat'],
  ['affiliates','Affiliate links','external'],
  ['analytics','Analytics','grid'],
  ['settings','Settings','gear'],
];
const TITLES={dashboard:'Dashboard',posts:'Posts',categories:'Categories',comments:'Comments',media:'Media library',subscribers:'Subscribers',affiliates:'Affiliate links',analytics:'Analytics',settings:'Settings'};

export function AdminApp({email}){
  const router=useRouter();
  const [tab,setTab]=useState('dashboard');
  const [posts,setPosts]=useState([]);const [cats,setCats]=useState([]);
  const [comments,setComments]=useState([]);const [subs,setSubs]=useState([]);const [affs,setAffs]=useState([]);const [analytics,setAnalytics]=useState(null);const [settings,setSettings]=useState(null);const [affForm,setAffForm]=useState({name:'',slug:'',url:'',network:''});
  const [form,setForm]=useState(null);const [msg,setMsg]=useState('');
  const [catForm,setCatForm]=useState({name:'',slug:'',desc:''});
  const [query,setQuery]=useState('');const [statusFilter,setStatusFilter]=useState('all');
  const [sideOpen,setSideOpen]=useState(false);const [loading,setLoading]=useState(true);
  const [copied,setCopied]=useState('');
  const load=async()=>{
    const [p,c,cm,sb,af,an,st]=await Promise.all([api('/api/admin/posts'),api('/api/admin/categories'),api('/api/admin/comments'),api('/api/admin/subscribers'),api('/api/admin/affiliates'),api('/api/admin/analytics'),api('/api/admin/settings')]);
    setPosts(p.posts);setCats(c.categories);setComments(cm.comments);setSubs(sb.subscribers);setAffs(af.affiliates);setAnalytics(an.analytics);setSettings(st.settings);setLoading(false);};
  useEffect(()=>{load().catch(e=>{setMsg(e.message);setLoading(false);});},[]);
  const set=(k,v)=>setForm(f=>({...f,[k]:v}));
  const go=t=>{setTab(t);setForm(null);setSideOpen(false);};
  const savePost=async e=>{e.preventDefault();setMsg('');
    try{
      const payload={...form,
        publishAt:form.status==='scheduled'?(form.publishAt||form.scheduledAt||''):'',
        scheduledAt:form.status==='scheduled'?(form.publishAt||form.scheduledAt||''):'',
        secondaryKeywords:String(form.secondaryKeywords||'').split(',')
          .map(k=>k.trim()).filter(Boolean)};
      if(form.originalSlug) await api('/api/admin/posts',{method:'PUT',body:JSON.stringify(payload)});
      else await api('/api/admin/posts',{method:'POST',body:JSON.stringify(payload)});
      setForm(null);setMsg('Post saved.');await load();
    }catch(err){setMsg(err.message);}};
  const delPost=async slug=>{if(!confirm('Delete this post permanently?'))return;
    try{await api(`/api/admin/posts?slug=${encodeURIComponent(slug)}`,{method:'DELETE'});
      setMsg('Post deleted.');await load();}catch(err){setMsg(err.message);}};
  const uploadFile=async file=>{
    const fd=new FormData();fd.append('file',file);
    const res=await fetch('/api/admin/upload',{method:'POST',body:fd});
    const d=await res.json().catch(()=>({}));
    if(!res.ok) throw new Error(d.error||'Upload failed.');
    return d.url;};
  const upload=async e=>{const file=e.target.files?.[0];if(!file)return;
    try{set('featured',await uploadFile(file));}catch(err){setMsg(err.message);}};
  const mediaUpload=async e=>{const file=e.target.files?.[0];if(!file)return;
    try{const url=await uploadFile(file);setMsg(`Uploaded: ${url}`);setCopied(url);}catch(err){setMsg(err.message);}};
  const saveCat=async e=>{e.preventDefault();
    try{await api('/api/admin/categories',{method:'POST',body:JSON.stringify(catForm)});
      setCatForm({name:'',slug:'',desc:''});setMsg('Category added.');await load();}
    catch(err){setMsg(err.message);}};
  const delCat=async slug=>{if(!confirm('Delete this category?'))return;
    try{await api(`/api/admin/categories?slug=${encodeURIComponent(slug)}`,{method:'DELETE'});
      await load();}catch(err){setMsg(err.message);}};
  const delComment=async c=>{if(!confirm('Delete this comment?'))return;
    try{await api(`/api/admin/comments?slug=${encodeURIComponent(c.slug)}&index=${c.index}`,{method:'DELETE'});
      await load();}catch(err){setMsg(err.message);}};
  const approveComment=async c=>{
    try{await api('/api/admin/comments',{method:'PATCH',body:JSON.stringify({slug:c.slug,index:c.index,status:c.status==='approved'?'pending':'approved'})});
      await load();}catch(err){setMsg(err.message);}};
  const logout=async()=>{await api('/api/admin/logout',{method:'POST'});
    router.push('/admin/login');router.refresh();};
  const copy=async url=>{try{await navigator.clipboard.writeText(url);setCopied(url);}catch{setCopied(url);}};

  const saveSettings=async e=>{e.preventDefault();try{const d=await api('/api/admin/settings',{method:'PUT',body:JSON.stringify(settings)});setSettings(d.settings);setMsg('Settings saved.');}catch(err){setMsg(err.message);}};
  const [branding,setBranding]=useState(null);
  useEffect(()=>{if(tab==='settings')api('/api/admin/branding').then(d=>setBranding(d.branding)).catch(()=>{});},[tab]);
  const uploadBranding=async(kind,e)=>{const file=e.target.files?.[0];e.target.value='';if(!file)return;
    const fd=new FormData();fd.append('kind',kind);fd.append('file',file);
    try{const res=await fetch('/api/admin/branding',{method:'POST',body:fd});
      const d=await res.json().catch(()=>({}));
      if(!res.ok)throw new Error(d.error||'Upload failed.');
      setBranding(d.branding);setMsg(`${kind==='logo'?'Logo':'Favicon'} updated. It is live on the website now.`);}
    catch(err){setMsg(err.message);}};
  const resetBranding=async kind=>{
    try{const d=await api(`/api/admin/branding?kind=${kind}`,{method:'DELETE'});
      setBranding(d.branding);setMsg(`${kind==='logo'?'Logo':'Favicon'} reset to the default.`);}
    catch(err){setMsg(err.message);}};
  const setN=(k,v)=>setSettings(s=>({...s,newsletter:{...s.newsletter,[k]:v}}));
  const setA=(k,v)=>setSettings(s=>({...s,adsense:{...s.adsense,[k]:v}}));
  const delSub=async email=>{if(!confirm('Remove subscriber?'))return;await api(`/api/admin/subscribers?email=${encodeURIComponent(email)}`,{method:'DELETE'});await load();};
  const saveAff=async e=>{e.preventDefault();try{await api('/api/admin/affiliates',{method:'POST',body:JSON.stringify(affForm)});setAffForm({name:'',slug:'',url:'',network:''});setMsg('Affiliate link added.');await load();}catch(err){setMsg(err.message);}};
  const delAff=async slug=>{if(!confirm('Delete affiliate link?'))return;await api(`/api/admin/affiliates?slug=${slug}`,{method:'DELETE'});await load();};
  const stats=useMemo(()=>({
    total:posts.length,
    published:posts.filter(p=>displayStatus(p)==='published').length,
    draft:posts.filter(p=>p.status==='draft').length,
    scheduled:posts.filter(p=>isFutureScheduled(p)).length,
    comments:comments.length,cats:cats.length,
  }),[posts,comments,cats]);
  const filtered=useMemo(()=>posts.filter(p=>
    (statusFilter==='all'||displayStatus(p)===statusFilter||(statusFilter==='scheduled'&&isFutureScheduled(p)))&&
    (!query||`${p.title} ${p.slug} ${p.category}`.toLowerCase().includes(query.toLowerCase()))
  ),[posts,query,statusFilter]);
  const catCounts=cats.map(c=>({...c,n:posts.filter(p=>p.category===c.slug).length}))
    .sort((a,b)=>b.n-a.n);
  const maxCat=Math.max(1,...catCounts.map(c=>c.n));
  const media=[...new Map(posts.filter(p=>p.featured).map(p=>[p.featured,p])).values()];
  const catName=slug=>cats.find(c=>c.slug===slug)?.name||slug;
  const counts={posts:stats.total,categories:stats.cats,comments:stats.comments,subscribers:subs.length,affiliates:affs.length};

  const postRow=p=><tr key={p.slug}>
    <td><div className="postCell">
      {p.featured?<img className="postThumb" src={p.featured} alt=""/>:<span className="postThumb empty"><Icon n="image" s={18}/></span>}
      <div className="postCellText"><strong>{p.title}</strong><small>/{p.slug}</small></div>
    </div></td>
    <td><span className="catPill">{catName(p.category)}</span></td>
    <td><span className={`adminBadge ${displayStatus(p)}`}><span className="dot"/>{displayStatus(p)}</span>
      {isFutureScheduled(p)&&<small className="schedAt">Publishes {new Date(p.publishAt||p.scheduledAt).toLocaleString('en-US',{timeZone:'America/New_York',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})} ET</small>}
      {p.primaryKeyword&&<small className="schedAt">Keyword: {p.primaryKeyword}</small>}</td>
    <td className="nowrap">{p.date}</td>
    <td><div className="rowActions">
      <a className="iconAction" href={`/${p.slug}`} target="_blank" rel="noreferrer" title="View post"><Icon n="eye" s={17}/></a>
      <button className="iconAction" title="Edit" onClick={()=>{setTab('posts');setForm(editForm(p));}}><Icon n="edit" s={17}/></button>
      <button className="iconAction danger" title="Delete" onClick={()=>delPost(p.slug)}><Icon n="trash" s={17}/></button>
    </div></td></tr>;

  const postsTable=list=><div className="tableWrap"><table className="adminTable">
    <thead><tr><th>Post</th><th>Category</th><th>Status</th><th>Date</th><th className="right">Actions</th></tr></thead>
    <tbody>{list.length?list.map(postRow):<tr><td colSpan={5} className="emptyRow">No posts found.</td></tr>}</tbody>
  </table></div>;

  return <div className="adminLayout">
    {sideOpen&&<button className="sideScrim" aria-label="Close menu" onClick={()=>setSideOpen(false)}/>}
    <aside className={`sidebar${sideOpen?' open':''}`}>
      <div className="sideBrand"><LogoMark size={42}/>
        <div><strong>Take Pets Care</strong><small>Admin dashboard</small></div></div>
      <nav className="sideNav" aria-label="Admin">
        {NAV.map(([id,label,icon])=><button key={id} className={tab===id?'on':''} onClick={()=>go(id)}>
          <Icon n={icon}/><span>{label}</span>
          {counts[id]!=null&&<span className="navCount">{counts[id]}</span>}
        </button>)}
      </nav>
      <div className="sideFoot">
        <a className="sideLink" href="/" target="_blank" rel="noreferrer"><Icon n="external" s={17}/><span>View website</span></a>
        <div className="sideUser">
          <span className="avatar">{(email||'A').slice(0,1).toUpperCase()}</span>
          <div className="sideUserText"><strong>Administrator</strong><small title={email}>{email}</small></div>
          <button className="iconAction light" title="Log out" onClick={logout}><Icon n="logout" s={18}/></button>
        </div>
      </div>
    </aside>

    <div className="adminMain">
      <header className="topbar">
        <button className="iconAction burger" aria-label="Open menu" onClick={()=>setSideOpen(true)}><Icon n="menu"/></button>
        <div className="topTitle"><h1>{form?(form.originalSlug?'Edit post':'New post'):TITLES[tab]}</h1>
          <p>{tab==='dashboard'?'Overview of your website content':`Manage your ${TITLES[tab].toLowerCase()}`}</p></div>
        <label className="topSearch"><Icon n="search" s={17}/>
          <input value={query} placeholder="Search posts…"
            onChange={e=>{setQuery(e.target.value);if(tab!=='posts')setTab('posts');setForm(null);}}/></label>
        <button className="adminBtn" onClick={()=>{setTab('posts');setForm({...blank});}}><Icon n="plus" s={17}/> New post</button>
      </header>

      <main className="adminContent">
        {msg&&<p className="adminOk toast" role="status">{msg}</p>}
        {loading&&<p className="adminMuted">Loading dashboard…</p>}

        {tab==='dashboard'&&!loading&&<>
          <section className="statGrid">
            {[
              ['Total posts',stats.total,'post','teal'],
              ['Published',stats.published,'check','green'],
              ['Drafts',stats.draft,'edit','amber'],
              ['Scheduled',stats.scheduled,'clock','blue'],
              ['Comments',stats.comments,'chat','coral'],
              ['Categories',stats.cats,'folder','violet'],['Subscribers',subs.length,'chat','teal'],['Page views',analytics?.total||0,'eye','green'],
            ].map(([label,n,icon,tone])=><article key={label} className="statCard">
              <span className={`statIcon ${tone}`}><Icon n={icon} s={21}/></span>
              <div><strong>{n}</strong><small>{label}</small></div>
            </article>)}
          </section>

          <section className="dashGrid">
            <article className="panel">
              <div className="panelHead"><h2>Posts by category</h2>
                <button className="textBtn" onClick={()=>go('categories')}>Manage</button></div>
              {catCounts.length?catCounts.map(c=><div key={c.slug} className="barRow">
                <span className="barLabel" title={c.name}>{c.name}</span>
                <span className="barTrack"><span className="barFill" style={{width:`${Math.round(c.n/maxCat*100)}%`}}/></span>
                <strong>{c.n}</strong></div>)
              :<p className="adminMuted">No categories yet.</p>}
            </article>
            <article className="panel">
              <div className="panelHead"><h2>Publishing status</h2></div>
              {[['Published',stats.published,'green'],['Draft',stats.draft,'amber'],['Scheduled',stats.scheduled,'blue']]
                .map(([label,n,tone])=><div key={label} className="barRow">
                  <span className="barLabel">{label}</span>
                  <span className="barTrack"><span className={`barFill ${tone}`}
                    style={{width:`${stats.total?Math.round(n/stats.total*100):0}%`}}/></span>
                  <strong>{n}</strong></div>)}
              <div className="quickActions">
                <button className="adminBtn" onClick={()=>{setTab('posts');setForm({...blank});}}><Icon n="plus" s={16}/> Write a post</button>
                <button className="adminBtn ghost" onClick={()=>go('comments')}>Review comments ({stats.comments})</button>
              </div>
            </article>
          </section>

          <section className="panel">
            <div className="panelHead"><h2>Recent posts</h2>
              <button className="textBtn" onClick={()=>go('posts')}>View all posts</button></div>
            {postsTable(posts.slice(0,6))}
          </section>
        </>}

        {tab==='posts'&&!form&&!loading&&<section className="panel">
          <div className="panelHead wrapHead">
            <div className="filterTabs">
              {[['all',`All (${stats.total})`],['published',`Published (${stats.published})`],
                ['draft',`Draft (${stats.draft})`],['scheduled',`Scheduled (${stats.scheduled})`]]
                .map(([id,label])=><button key={id} className={statusFilter===id?'on':''}
                  onClick={()=>setStatusFilter(id)}>{label}</button>)}
            </div>
            <button className="adminBtn" onClick={()=>setForm({...blank})}><Icon n="plus" s={16}/> New post</button>
          </div>
          {postsTable(filtered)}
        </section>}

        {tab==='posts'&&form&&<form className="panel adminForm" onSubmit={savePost}>
          <div className="formGrid">
            <div className="formMain">
              <label>Title<input required value={form.title} placeholder="Post title" onChange={e=>set('title',e.target.value)}/></label>
              <label>Slug (URL)<input value={form.slug} placeholder="auto from title" onChange={e=>set('slug',e.target.value)}/></label>
              <label>Excerpt<textarea rows={2} value={form.excerpt} onChange={e=>set('excerpt',e.target.value)}/></label>
              <div className="fieldLabel">Content
                <RichEditor key={form.originalSlug||'new'} value={form.content}
                  onChange={html=>set('content',html)} onUpload={uploadFile}/></div>
              <h3 className="formSub">SEO</h3>
              <label>SEO title<input value={form.seoTitle} onChange={e=>set('seoTitle',e.target.value)}/>
                <small className="adminMuted">{(form.seoTitle||'').length} characters</small></label>
              <label>SEO description<textarea rows={2} value={form.seoDescription} onChange={e=>set('seoDescription',e.target.value)}/>
                <small className="adminMuted">{(form.seoDescription||'').length} characters</small></label>
              <h3 className="formSub">Keywords &amp; research (internal only)</h3>
              <label>Primary keyword<input value={form.primaryKeyword||''} placeholder="e.g. how often should you change cat litter"
                onChange={e=>set('primaryKeyword',e.target.value)}/></label>
              <label>Secondary keywords<input value={form.secondaryKeywords||''} placeholder="Comma separated, e.g. scoop litter box daily, cat litter schedule"
                onChange={e=>set('secondaryKeywords',e.target.value)}/></label>
              <label>Search intent<input value={form.searchIntent||''} placeholder="e.g. Informational — owner wants a simple schedule"
                onChange={e=>set('searchIntent',e.target.value)}/></label>
              <label>Research notes<textarea rows={4} value={form.researchNotes||''}
                placeholder="What you researched before writing: sources checked, seasonality, competition notes. Never shown on the website."
                onChange={e=>set('researchNotes',e.target.value)}/></label>
            </div>
            <aside className="formSide">
              <div className="sidePanel">
                <h3>Publish</h3>
                <label>Status<select value={form.status} onChange={e=>set('status',e.target.value)}>
                  <option value="draft">Draft</option><option value="published">Published</option>
                  <option value="scheduled">Scheduled</option></select></label>
                {form.status==='scheduled'&&<label>Publish at
                  <input type="datetime-local" value={String(form.publishAt||form.scheduledAt||'').slice(0,16)}
                    onChange={e=>{set('publishAt',e.target.value);set('scheduledAt',e.target.value);}}/>
                  <small className="adminMuted">Post stays hidden everywhere until this time, then appears automatically.</small></label>}
                <label>Category<select value={form.category} onChange={e=>set('category',e.target.value)}>
                  {cats.map(c=><option key={c.slug} value={c.slug}>{c.name}</option>)}</select></label>
                <div className="adminRowBtns">
                  <button className="adminBtn">Save post</button>
                  <button type="button" className="adminBtn ghost" onClick={()=>setForm(null)}>Cancel</button>
                </div>
              </div>
              <div className="sidePanel">
                <h3>Featured image</h3>
                {form.featured
                  ?<img className="adminPreview" src={form.featured} alt={form.alt||''}/>
                  :<div className="previewEmpty"><Icon n="image" s={30}/><span>No image selected</span></div>}
                <label>Image URL<input value={form.featured} onChange={e=>set('featured',e.target.value)} placeholder="/uploads/… or /images/…"/></label>
                <label className="uploadBtn"><Icon n="upload" s={16}/> Upload image
                  <input type="file" accept="image/*" hidden onChange={upload}/></label>
                <label>Image alt text<input value={form.alt} onChange={e=>set('alt',e.target.value)}/></label>
              </div>
            </aside>
          </div>
        </form>}

        {tab==='categories'&&!loading&&<div className="dashGrid uneven">
          <section className="panel">
            <div className="panelHead"><h2>All categories</h2></div>
            <div className="tableWrap"><table className="adminTable">
              <thead><tr><th>Name</th><th>Slug</th><th>Posts</th><th className="right">Actions</th></tr></thead>
              <tbody>{catCounts.map(c=><tr key={c.slug}>
                <td><strong>{c.name}</strong>{c.desc&&<small className="blockMuted">{c.desc}</small>}</td>
                <td>/{c.slug}</td><td>{c.n}</td>
                <td><div className="rowActions">
                  <a className="iconAction" href={`/category/${c.slug}`} target="_blank" rel="noreferrer" title="View category"><Icon n="eye" s={17}/></a>
                  <button className="iconAction danger" title="Delete" onClick={()=>delCat(c.slug)}><Icon n="trash" s={17}/></button>
                </div></td></tr>)}</tbody></table></div>
          </section>
          <section className="panel">
            <div className="panelHead"><h2>Add category</h2></div>
            <form className="adminForm compact" onSubmit={saveCat}>
              <label>Name<input required value={catForm.name} onChange={e=>setCatForm({...catForm,name:e.target.value})}/></label>
              <label>Slug<input value={catForm.slug} placeholder="auto from name" onChange={e=>setCatForm({...catForm,slug:e.target.value})}/></label>
              <label>Description<input value={catForm.desc} onChange={e=>setCatForm({...catForm,desc:e.target.value})}/></label>
              <button className="adminBtn">Add category</button>
            </form>
          </section>
        </div>}

        {tab==='comments'&&!loading&&<section className="panel">
          <div className="panelHead"><h2>All comments</h2><span className="adminMuted">{comments.length} total</span></div>
          {comments.length===0?<div className="emptyState"><Icon n="chat" s={34}/><p>No comments yet.</p>
            <small>New reader comments will appear here for moderation.</small></div>
          :<div className="tableWrap"><table className="adminTable">
            <thead><tr><th>Author</th><th>Comment</th><th>Post</th><th>Date</th><th className="right">Actions</th></tr></thead>
            <tbody>{comments.map((c,i)=><tr key={i}>
              <td><div className="postCell"><span className="avatar small">{(c.name||'?').slice(0,1).toUpperCase()}</span>
                <strong>{c.name}</strong></div></td>
              <td className="commentText">{c.text}</td>
              <td><a href={`/${c.slug}`} target="_blank" rel="noreferrer">/{c.slug}</a></td>
              <td className="nowrap">{String(c.date||'').slice(0,10)}<br/><small>{c.status==='approved'?'Approved':'Pending'}</small></td>
              <td><div className="rowActions">
                <button className="adminBtn ghost" onClick={()=>approveComment(c)}>{c.status==='approved'?'Unapprove':'Approve'}</button>
                <button className="iconAction danger" title="Delete comment" onClick={()=>delComment(c)}><Icon n="trash" s={17}/></button>
              </div></td></tr>)}</tbody></table></div>}
        </section>}

        {tab==='media'&&!loading&&<section className="panel">
          <div className="panelHead wrapHead"><h2>Featured images in use</h2>
            <label className="adminBtn uploadLabel"><Icon n="upload" s={16}/> Upload image
              <input type="file" accept="image/*" hidden onChange={mediaUpload}/></label></div>
          {media.length===0?<div className="emptyState"><Icon n="image" s={34}/><p>No media yet.</p></div>
          :<div className="mediaGrid">{media.map(p=><figure key={p.featured} className="mediaCard">
              <img src={p.featured} alt={p.alt||''} loading="lazy"/>
              <figcaption><span title={p.featured}>{p.featured}</span>
                <button className="iconAction" title="Copy URL" onClick={()=>copy(p.featured)}>
                  <Icon n={copied===p.featured?'check':'copy'} s={16}/></button></figcaption>
            </figure>)}</div>}
          <p className="adminMuted mediaNote">Uploads are saved to <code>/uploads/</code>. Copy a URL and paste it into a post&apos;s featured image field.</p>
        </section>}

        {tab==='subscribers'&&!loading&&<section className="panel">
          <div className="panelHead wrapHead"><h2>Newsletter subscribers ({subs.length})</h2>
          <a className="adminBtn" href="/api/admin/subscribers?format=csv">Export CSV</a></div>
          {subs.length===0?<p className="adminMuted">No subscribers yet.</p>:
          <div className="tableWrap"><table className="adminTable"><thead><tr><th>Email</th><th>Date</th><th>Source</th><th className="right">Actions</th></tr></thead>
          <tbody>{subs.map(s=><tr key={s.email}><td><strong>{s.email}</strong></td><td>{String(s.date).slice(0,10)}</td><td>{s.source||'website'}</td>
          <td><div className="rowActions"><button className="iconAction danger" onClick={()=>delSub(s.email)}><Icon n="trash" s={17}/></button></div></td></tr>)}</tbody></table></div>}
        </section>}

        {tab==='affiliates'&&!loading&&<div className="dashGrid uneven">
          <section className="panel"><div className="panelHead"><h2>Affiliate links</h2></div>
          {affs.length===0?<p className="adminMuted">No affiliate links yet. Use /go/slug in posts.</p>:
          <div className="tableWrap"><table className="adminTable"><thead><tr><th>Name</th><th>Short link</th><th>Network</th><th>Clicks</th><th className="right">Actions</th></tr></thead>
          <tbody>{affs.map(a=><tr key={a.slug}><td><strong>{a.name}</strong><small className="blockMuted">{a.url}</small></td>
          <td><button className="textBtn" onClick={()=>copy('/go/'+a.slug)}>/go/{a.slug}</button></td><td>{a.network}</td><td>{a.clicks||0}</td>
          <td><div className="rowActions"><button className="iconAction danger" onClick={()=>delAff(a.slug)}><Icon n="trash" s={17}/></button></div></td></tr>)}</tbody></table></div>}
          </section>
          <section className="panel"><div className="panelHead"><h2>Add affiliate link</h2></div>
          <form className="adminForm compact" onSubmit={saveAff}>
            <label>Name<input required value={affForm.name} onChange={e=>setAffForm({...affForm,name:e.target.value})}/></label>
            <label>Slug<input value={affForm.slug} placeholder="auto" onChange={e=>setAffForm({...affForm,slug:e.target.value})}/></label>
            <label>Affiliate URL<input required type="url" value={affForm.url} onChange={e=>setAffForm({...affForm,url:e.target.value})}/></label>
            <label>Network<input value={affForm.network} placeholder="Amazon, Chewy…" onChange={e=>setAffForm({...affForm,network:e.target.value})}/></label>
            <button className="adminBtn">Add link</button></form></section>
        </div>}

        {tab==='analytics'&&!loading&&<div className="dashGrid">
          <section className="panel"><div className="panelHead"><h2>Page views</h2></div>
            <p className="bigStat">{analytics?.total||0}</p><p className="adminMuted">Total recorded page views</p>
            {Object.entries(analytics?.byDay||{}).sort().slice(-14).map(([d,n])=><div key={d} className="barRow"><span className="barLabel">{d}</span><strong>{n}</strong></div>)}
          </section>
          <section className="panel"><div className="panelHead"><h2>Top pages</h2></div>
            {Object.entries(analytics?.byPath||{}).sort((a,b)=>b[1]-a[1]).slice(0,15).map(([path,n])=><div key={path} className="barRow"><span className="barLabel" title={path}>{path}</span><strong>{n}</strong></div>)}
            {!analytics?.total&&<p className="adminMuted">Views will appear as visitors browse the site.</p>}
          </section>
        </div>}

        {tab==='settings'&&!loading&&settings&&<div className="dashGrid">
          <section className="panel">
            <div className="panelHead"><h2>Logo &amp; favicon</h2></div>
            {[['logo','Logo','Shown in the website header and footer. PNG, JPG, WebP or SVG, up to 2 MB.','image/png,image/jpeg,image/webp,image/svg+xml'],
              ['favicon','Favicon','The small icon in the browser tab. PNG, ICO or SVG (square works best), up to 512 KB.','image/png,image/x-icon,image/vnd.microsoft.icon,image/svg+xml']]
            .map(([kind,label,hint,accept])=><div key={kind} className="brandingRow">
              <img className="brandingPreview" src={branding?.[kind]?.url||`/api/branding/${kind}`} alt={`Current ${label.toLowerCase()}`}/>
              <div className="brandingInfo">
                <strong>{label}</strong>
                <span className="adminMuted">{branding?.[kind]?.custom?'Custom file uploaded.':'Using the default.'} {hint}</span>
                <div className="adminRowBtns">
                  <label className="adminBtn ghost brandingUpload"><Icon n="upload" s={16}/> Upload {label.toLowerCase()}
                    <input type="file" accept={accept} hidden onChange={e=>uploadBranding(kind,e)}/></label>
                  {branding?.[kind]?.custom&&<button type="button" className="adminBtn ghost" onClick={()=>resetBranding(kind)}>Reset to default</button>}
                </div>
              </div>
            </div>)}
            <p className="adminMuted mediaNote">Changes go live on the website immediately and stay saved across updates.</p>
          </section>
          <section className="panel">
            <div className="panelHead"><h2>Website</h2></div>
            <dl className="settingList">
              <div><dt>Site name</dt><dd>Take Pets Care</dd></div>
              <div><dt>Tagline</dt><dd>Indoor cat care, made simple</dd></div>
              <div><dt>Domain</dt><dd>takepetscare.com</dd></div>
              <div><dt>Audience</dt><dd>Indoor cat owners — US, UK, Canada &amp; Australia</dd></div>
            </dl>
            <a className="adminBtn ghost" href="/" target="_blank" rel="noreferrer"><Icon n="external" s={16}/> Open website</a>
          </section>
          <section className="panel">
            <div className="panelHead"><h2>Admin account</h2></div>
            <dl className="settingList">
              <div><dt>Signed in as</dt><dd>{email}</dd></div>
              <div><dt>Password</dt><dd>••••••••</dd></div>
            </dl>
            <div className="adminRowBtns">
              <Link className="adminBtn ghost" href="/admin/forgot">Change password by email</Link>
              <button className="adminBtn ghost dangerBtn" onClick={logout}><Icon n="logout" s={16}/> Log out</button>
            </div>
            <p className="adminMuted mediaNote">Password reset links are emailed to the admin address and stay valid for 1 hour.</p>
          </section>
          <section className="panel"><div className="panelHead"><h2>Newsletter connection</h2></div>
            <form className="adminForm compact" onSubmit={saveSettings}>
              <label>Provider<select value={settings.newsletter.provider} onChange={e=>setN('provider',e.target.value)}>
                <option value="none">Store on this site only</option><option value="mailchimp">Mailchimp</option>
                <option value="mailpoet">MailPoet</option><option value="gmail">Gmail SMTP</option></select></label>
              {settings.newsletter.provider==='mailchimp'&&<><label>Mailchimp API key<input type="password" value={settings.newsletter.apiKey} onChange={e=>setN('apiKey',e.target.value)}/></label>
              <label>Audience / List ID<input value={settings.newsletter.listId} onChange={e=>setN('listId',e.target.value)}/></label></>}
              {settings.newsletter.provider==='mailpoet'&&<label>WordPress site URL<input value={settings.newsletter.siteUrl} placeholder="https://…" onChange={e=>setN('siteUrl',e.target.value)}/></label>}
              {settings.newsletter.provider==='gmail'&&<><label>Gmail address<input value={settings.newsletter.smtpUser} onChange={e=>setN('smtpUser',e.target.value)}/></label>
              <label>Gmail app password<input type="password" value={settings.newsletter.smtpPass} onChange={e=>setN('smtpPass',e.target.value)}/></label>
              <label>From / notify email<input value={settings.newsletter.fromEmail} onChange={e=>setN('fromEmail',e.target.value)}/></label></>}
              <button className="adminBtn">Save newsletter settings</button>
              <p className="adminMuted">Subscribers are always stored here first, then synced to the connected provider.</p>
            </form></section>
          <section className="panel"><div className="panelHead"><h2>AdSense</h2></div>
            <form className="adminForm compact" onSubmit={saveSettings}>
              <label className="checkRow"><input type="checkbox" checked={settings.adsense.enabled} onChange={e=>setA('enabled',e.target.checked)}/> Enable ads</label>
              <label>Ad code<textarea rows={5} value={settings.adsense.code} placeholder="Paste AdSense ad unit code" onChange={e=>setA('code',e.target.value)}/></label>
              {['header','inArticle','sidebar','footer'].map(k=><label key={k} className="checkRow">
                <input type="checkbox" checked={!!settings.adsense.placements[k]}
                onChange={e=>setSettings(s=>({...s,adsense:{...s.adsense,placements:{...s.adsense.placements,[k]:e.target.checked}}}))}/> {k}</label>)}
              <button className="adminBtn">Save AdSense settings</button></form></section>
          <section className="panel"><div className="panelHead"><h2>Backup</h2></div>
            <p className="adminMuted">Download posts, categories, comments, subscribers, affiliate links and settings as JSON. API keys are excluded.</p>
            <a className="adminBtn" href="/api/admin/backup">Download backup JSON</a></section>
        </div>}
      </main>
    </div>
  </div>;
}
