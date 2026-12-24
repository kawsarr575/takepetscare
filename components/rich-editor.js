'use client';
import {useEffect,useRef,useState} from 'react';
import {contentToHtml,sanitizeHtml} from '@/lib/sanitize';

/* Lightweight rich-text editor: contentEditable + toolbar, no dependencies.
   Emits sanitized HTML via onChange. Remount (key) to load another post. */

const TOOLS=[
  // [command, label, title, value?]
  ['undo','↩','Undo'],['redo','↪','Redo'],'|',
  ['formatBlock','P','Paragraph','p'],
  ['formatBlock','H2','Heading 2','h2'],
  ['formatBlock','H3','Heading 3','h3'],'|',
  ['bold','B','Bold (Ctrl+B)'],['italic','I','Italic (Ctrl+I)'],
  ['underline','U','Underline (Ctrl+U)'],['strikeThrough','S','Strikethrough'],'|',
  ['insertUnorderedList','• List','Bullet list'],
  ['insertOrderedList','1. List','Numbered list'],
  ['formatBlock','❝','Quote','blockquote'],'|',
  ['link','🔗 Link','Add link'],['unlink','Unlink','Remove link'],
  ['image','🖼 Image','Insert image'],['table','▦ Table','Insert table'],'|',
  ['removeFormat','Clear','Clear formatting'],
];

export default function RichEditor({value,onChange,onUpload}){
  const ref=useRef(null);const fileRef=useRef(null);
  const [active,setActive]=useState({});
  const [words,setWords]=useState(0);

  useEffect(()=>{ // initial load only; parent remounts per post
    if(ref.current) ref.current.innerHTML=contentToHtml(value)||'<p></p>';
    updateMeta();
    document.execCommand('defaultParagraphSeparator',false,'p');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);

  const emit=()=>{if(ref.current) onChange(sanitizeHtml(ref.current.innerHTML));updateMeta();};
  const updateMeta=()=>{
    const text=ref.current?.innerText.trim()||'';
    setWords(text?text.split(/\s+/).length:0);
    const a={};
    for(const c of ['bold','italic','underline','strikeThrough',
      'insertUnorderedList','insertOrderedList'])
      try{a[c]=document.queryCommandState(c);}catch{a[c]=false;}
    try{
      const block=document.queryCommandValue('formatBlock')?.toLowerCase();
      a.block=block;
    }catch{a.block='';}
    setActive(a);
  };
  const exec=(cmd,val=null)=>{
    ref.current?.focus();
    document.execCommand(cmd,false,val);
    emit();
  };
  const insertHtml=html=>exec('insertHTML',html);

  const addLink=()=>{
    const url=window.prompt('Link URL (https://… or /page):','https://');
    if(!url||url==='https://') return;
    if(!/^(https?:\/\/|\/(?!\/)|#|mailto:|tel:)/i.test(url.trim())){
      window.alert('Please use an https://, /path, #anchor, mailto: or tel: link.');return;
    }
    exec('createLink',url.trim());
  };
  const addImageUrl=()=>{
    const url=window.prompt('Image URL:','/images/');
    if(!url) return;
    const alt=window.prompt('Image alt text (describe the image):','')||'';
    insertHtml(`<figure><img src="${url.replace(/"/g,'&quot;')}" alt="${alt.replace(/"/g,'&quot;')}"></figure><p></p>`);
  };
  const onImageFile=async e=>{
    const file=e.target.files?.[0];e.target.value='';
    if(!file) return;
    if(!onUpload){addImageUrl();return;}
    try{
      const url=await onUpload(file);
      const alt=window.prompt('Image alt text (describe the image):','')||'';
      insertHtml(`<figure><img src="${url}" alt="${alt.replace(/"/g,'&quot;')}"></figure><p></p>`);
    }catch(err){window.alert(err.message||'Upload failed.');}
  };
  const addTable=()=>{
    const rows=Math.min(20,Math.max(1,parseInt(window.prompt('Table rows:','3'),10)||0));
    if(!rows) return;
    const cols=Math.min(8,Math.max(1,parseInt(window.prompt('Table columns:','3'),10)||0));
    if(!cols) return;
    let html='<table><thead><tr>'+'<th>Heading</th>'.repeat(cols)+'</tr></thead><tbody>';
    for(let r=1;r<rows;r++) html+='<tr>'+'<td>Cell</td>'.repeat(cols)+'</tr>';
    insertHtml(html+'</tbody></table><p></p>');
  };
  const run=tool=>{
    const [cmd,,,val]=tool;
    if(cmd==='link') return addLink();
    if(cmd==='image') return onUpload?fileRef.current?.click():addImageUrl();
    if(cmd==='table') return addTable();
    exec(cmd,val);
  };
  const isOn=tool=>{
    const [cmd,,,val]=tool;
    if(cmd==='formatBlock') return active.block===val;
    return !!active[cmd];
  };
  const onPaste=e=>{
    e.preventDefault();
    const html=e.clipboardData.getData('text/html');
    const text=e.clipboardData.getData('text/plain');
    insertHtml(html?sanitizeHtml(html)
      :text.split(/\n{2,}/).map(p=>`<p>${p.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/\n/g,'<br>')}</p>`).join(''));
  };

  return <div className="richEditor">
    <div className="editorToolbar" role="toolbar" aria-label="Formatting">
      {TOOLS.map((tool,i)=>tool==='|'
        ?<span key={i} className="toolSep" aria-hidden="true"/>
        :<button key={i} type="button" title={tool[2]} aria-label={tool[2]}
            aria-pressed={isOn(tool)} className={`toolBtn${isOn(tool)?' on':''}${
              tool[0]==='bold'?' b':tool[0]==='italic'?' i':tool[0]==='underline'?' u':tool[0]==='strikeThrough'?' s':''}`}
            onMouseDown={e=>e.preventDefault()} onClick={()=>run(tool)}>{tool[1]}</button>)}
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={onImageFile}/>
    </div>
    <div ref={ref} className="editorBody" contentEditable suppressContentEditableWarning
      role="textbox" aria-multiline="true" aria-label="Post content"
      data-placeholder="Write your guide here…"
      onInput={emit} onKeyUp={updateMeta} onMouseUp={updateMeta} onPaste={onPaste}/>
    <div className="editorFoot"><span>{words} words</span>
      <span>Headings (H2) become the Table of Contents on the post page.</span></div>
  </div>;
}
