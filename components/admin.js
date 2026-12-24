'use client';
import {useEffect,useState} from 'react';
import {useRouter,useSearchParams} from 'next/navigation';
import Link from 'next/link';

const api=async(url,opts={})=>{
  const res=await fetch(url,{headers:{'Content-Type':'application/json'},...opts});
  const data=await res.json().catch(()=>({}));
  if(!res.ok) throw new Error(data.error||'Something went wrong.');
  return data;
};

export function LoginForm(){
  const router=useRouter();
  const [email,setEmail]=useState('');const [password,setPassword]=useState('');
  const [error,setError]=useState('');const [busy,setBusy]=useState(false);
  const submit=async e=>{e.preventDefault();setBusy(true);setError('');
    try{await api('/api/admin/login',{method:'POST',body:JSON.stringify({email,password})});
      router.push('/admin');router.refresh();}
    catch(err){setError(err.message);}setBusy(false);};
  return <form className="adminCard" onSubmit={submit}>
    <h1>Dashboard login</h1>
    <p className="adminMuted">Take Pets Care admin only.</p>
    <label>Email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} autoComplete="username"/></label>
    <label>Password<input type="password" required value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password"/></label>
    {error&&<p className="adminError">{error}</p>}
    <button className="adminBtn" disabled={busy}>{busy?'Signing in…':'Sign in'}</button>
    <p className="adminMuted"><Link href="/admin/forgot">Forgot password?</Link></p>
  </form>;
}

export function ForgotForm(){
  const [email,setEmail]=useState('');const [msg,setMsg]=useState('');
  const [demoLink,setDemoLink]=useState('');const [busy,setBusy]=useState(false);
  const submit=async e=>{e.preventDefault();setBusy(true);
    try{const d=await api('/api/admin/forgot',{method:'POST',body:JSON.stringify({email})});
      setMsg(d.message);setDemoLink(d.demoLink||'');}
    catch(err){setMsg(err.message);}setBusy(false);};
  return <form className="adminCard" onSubmit={submit}>
    <h1>Forgot password</h1>
    <p className="adminMuted">Enter the admin email. We will email you a reset link (valid 1 hour).</p>
    <label>Email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label>
    {msg&&<p className="adminOk">{msg}</p>}
    {demoLink&&<p className="adminMuted">Demo mode (no SMTP yet): <a href={demoLink}>open reset link</a></p>}
    <button className="adminBtn" disabled={busy}>{busy?'Sending…':'Email me a reset link'}</button>
    <p className="adminMuted"><Link href="/admin/login">Back to login</Link></p>
  </form>;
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
  if(!token) return <div className="adminCard"><h1>Reset password</h1>
    <p className="adminError">No reset token in this link.</p>
    <p><Link href="/admin/forgot">Ask for a new reset link</Link></p></div>;
  return <form className="adminCard" onSubmit={submit}>
    <h1>Set a new password</h1>
    <label>New password (min 8 characters)
      <input type="password" required minLength={8} value={password} onChange={e=>setPassword(e.target.value)} autoComplete="new-password"/></label>
    <label>Confirm password
      <input type="password" required value={confirm} onChange={e=>setConfirm(e.target.value)} autoComplete="new-password"/></label>
    {error&&<p className="adminError">{error}</p>}
    {done&&<p className="adminOk">Password changed. Taking you to login…</p>}
    <button className="adminBtn">Save new password</button>
  </form>;
}

const blank={title:'',slug:'',category:'health-and-wellness',excerpt:'',content:'',
  featured:'',alt:'',seoTitle:'',seoDescription:'',status:'draft',scheduledAt:''};

export function AdminApp({email}){
  const router=useRouter();
  const [tab,setTab]=useState('posts');
  const [posts,setPosts]=useState([]);const [cats,setCats]=useState([]);
  const [comments,setComments]=useState([]);
  const [form,setForm]=useState(null);const [msg,setMsg]=useState('');
  const [catForm,setCatForm]=useState({name:'',slug:'',desc:''});
  const load=async()=>{
    const [p,c,cm]=await Promise.all([api('/api/admin/posts'),api('/api/admin/categories'),api('/api/admin/comments')]);
    setPosts(p.posts);setCats(c.categories);setComments(cm.comments);};
  useEffect(()=>{load().catch(e=>setMsg(e.message));},[]);
  const set=(k,v)=>setForm(f=>({...f,[k]:v}));
  const savePost=async e=>{e.preventDefault();setMsg('');
    try{
      if(form.originalSlug) await api('/api/admin/posts',{method:'PUT',body:JSON.stringify(form)});
      else await api('/api/admin/posts',{method:'POST',body:JSON.stringify(form)});
      setForm(null);setMsg('Post saved.');await load();
    }catch(err){setMsg(err.message);}};
  const delPost=async slug=>{if(!confirm('Delete this post permanently?'))return;
    try{await api(`/api/admin/posts?slug=${encodeURIComponent(slug)}`,{method:'DELETE'});
      setMsg('Post deleted.');await load();}catch(err){setMsg(err.message);}};
  const upload=async e=>{const file=e.target.files?.[0];if(!file)return;
    const fd=new FormData();fd.append('file',file);
    const res=await fetch('/api/admin/upload',{method:'POST',body:fd});
    const d=await res.json().catch(()=>({}));
    if(res.ok) set('featured',d.url); else setMsg(d.error||'Upload failed.');};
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
  const logout=async()=>{await api('/api/admin/logout',{method:'POST'});
    router.push('/admin/login');router.refresh();};

  return <div className="adminShell">
    <div className="adminTop">
      <strong>Take Pets Care — Dashboard</strong>
      <span className="adminMuted">{email}</span>
      <button className="adminBtn ghost" onClick={logout}>Log out</button>
    </div>
    <div className="adminTabs">
      {[['posts',`Posts (${posts.length})`],['categories',`Categories (${cats.length})`],
        ['comments',`Comments (${comments.length})`]].map(([id,label])=>
        <button key={id} className={tab===id?'on':''} onClick={()=>setTab(id)}>{label}</button>)}
    </div>
    {msg&&<p className="adminOk">{msg}</p>}

    {tab==='posts'&&!form&&<>
      <button className="adminBtn" onClick={()=>setForm({...blank})}>+ New post</button>
      <table className="adminTable"><thead><tr>
        <th>Title</th><th>Category</th><th>Status</th><th>Date</th><th></th></tr></thead>
        <tbody>{posts.map(p=><tr key={p.slug}>
          <td>{p.title}<br/><small className="adminMuted">/{p.slug}</small></td>
          <td>{cats.find(c=>c.slug===p.category)?.name||p.category}</td>
          <td><span className={`adminBadge ${p.status}`}>{p.status}</span>
            {p.status==='scheduled'&&p.scheduledAt&&<><br/><small>{p.scheduledAt.replace('T',' ')}</small></>}</td>
          <td>{p.date}</td>
          <td className="adminRowBtns">
            <button onClick={()=>setForm({...p,originalSlug:p.slug})}>Edit</button>
            <button onClick={()=>delPost(p.slug)}>Delete</button>
          </td></tr>)}</tbody></table>
    </>}

    {tab==='posts'&&form&&<form className="adminForm" onSubmit={savePost}>
      <h2>{form.originalSlug?'Edit post':'New post'}</h2>
      <label>Title<input required value={form.title} onChange={e=>set('title',e.target.value)}/></label>
      <label>Slug (URL)<input value={form.slug} placeholder="auto from title" onChange={e=>set('slug',e.target.value)}/></label>
      <label>Category<select value={form.category} onChange={e=>set('category',e.target.value)}>
        {cats.map(c=><option key={c.slug} value={c.slug}>{c.name}</option>)}</select></label>
      <label>Excerpt<textarea rows={2} value={form.excerpt} onChange={e=>set('excerpt',e.target.value)}/></label>
      <label>Content<textarea rows={12} value={form.content} onChange={e=>set('content',e.target.value)}/></label>
      <label>Featured image URL<input value={form.featured} onChange={e=>set('featured',e.target.value)} placeholder="/uploads/… or /images/…"/></label>
      <label>Upload featured image<input type="file" accept="image/*" onChange={upload}/></label>
      {form.featured&&<img className="adminPreview" src={form.featured} alt={form.alt||''}/>}
      <label>Image alt text<input value={form.alt} onChange={e=>set('alt',e.target.value)}/></label>
      <label>SEO title<input value={form.seoTitle} onChange={e=>set('seoTitle',e.target.value)}/></label>
      <label>SEO description<textarea rows={2} value={form.seoDescription} onChange={e=>set('seoDescription',e.target.value)}/></label>
      <label>Status<select value={form.status} onChange={e=>set('status',e.target.value)}>
        <option value="draft">Draft</option><option value="published">Published</option>
        <option value="scheduled">Scheduled</option></select></label>
      {form.status==='scheduled'&&<label>Publish at
        <input type="datetime-local" value={form.scheduledAt} onChange={e=>set('scheduledAt',e.target.value)}/></label>}
      <div className="adminRowBtns">
        <button className="adminBtn">Save post</button>
        <button type="button" className="adminBtn ghost" onClick={()=>setForm(null)}>Cancel</button>
      </div>
    </form>}

    {tab==='categories'&&<>
      <form className="adminForm" onSubmit={saveCat}>
        <label>Name<input required value={catForm.name} onChange={e=>setCatForm({...catForm,name:e.target.value})}/></label>
        <label>Slug<input value={catForm.slug} placeholder="auto from name" onChange={e=>setCatForm({...catForm,slug:e.target.value})}/></label>
        <label>Description<input value={catForm.desc} onChange={e=>setCatForm({...catForm,desc:e.target.value})}/></label>
        <button className="adminBtn">Add category</button>
      </form>
      <table className="adminTable"><thead><tr><th>Name</th><th>Slug</th><th>Posts</th><th></th></tr></thead>
        <tbody>{cats.map(c=><tr key={c.slug}><td>{c.name}</td><td>/{c.slug}</td>
          <td>{posts.filter(p=>p.category===c.slug).length}</td>
          <td><button onClick={()=>delCat(c.slug)}>Delete</button></td></tr>)}</tbody></table>
    </>}

    {tab==='comments'&&<>
      {comments.length===0&&<p className="adminMuted">No comments yet.</p>}
      <table className="adminTable"><thead><tr><th>Post</th><th>Name</th><th>Comment</th><th>Date</th><th></th></tr></thead>
        <tbody>{comments.map((c,i)=><tr key={i}><td>/{c.slug}</td><td>{c.name}</td>
          <td>{c.text}</td><td>{String(c.date||'').slice(0,10)}</td>
          <td><button onClick={()=>delComment(c)}>Delete</button></td></tr>)}</tbody></table>
    </>}
  </div>;
}
