import {ImageResponse} from 'next/og';

/* Default paw icon generated from code (same mark as public/logo.svg),
   so no binary icon files need to live in the repo. Used by the
   /icon-192.png, /icon-512.png and /apple-touch-icon.png routes. */
export function pawIcon(size){
  const k=size/48;
  const dot=(cx,cy,rx,ry,fill='#fff7ed')=>(
    <div style={{position:'absolute',left:(cx-rx)*k,top:(cy-ry)*k,
      width:rx*2*k,height:ry*2*k,borderRadius:'50%',background:fill}}/>);
  return new ImageResponse(
    <div style={{position:'relative',width:size,height:size,display:'flex',
      background:'#0f766e',borderRadius:13*k}}>
      {dot(24,30,8.5,7)}
      {dot(13,21,4,4)}{dot(20,15.5,4.2,4.2)}
      {dot(28,15.5,4.2,4.2)}{dot(35,21,4,4)}
      {dot(39,9,4,4,'#e2725b')}
    </div>,
    {width:size,height:size});
}
