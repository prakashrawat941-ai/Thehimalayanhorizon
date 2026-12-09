'use client';
import {useState,useRef} from 'react';
import {browserDb} from '@/lib/supabase/client';
const allowed=['image/jpeg','image/png','image/webp','video/mp4','video/webm'];
async function prepare(file,ratio,width){
 if(!file.type.startsWith('image/')||(!ratio&&!width))return file;
 const bmp=await createImageBitmap(file);try{let sw=bmp.width,sh=bmp.height;if(ratio){const a=Number(ratio);if(sw/sh>a)sw=sh*a;else sh=sw/a;}
 const w=Math.min(Math.round(sw),width||2048),h=Math.max(1,Math.round(sh*w/sw));const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;canvas.getContext('2d').drawImage(bmp,(bmp.width-sw)/2,(bmp.height-sh)/2,sw,sh,0,0,w,h);const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',.88));if(!blob)throw Error('Image resize failed.');return new File([blob],'photo.webp',{type:'image/webp'});}finally{bmp.close();}
}
export function HomepageMediaUploader({kind,onUpload,busy,setBusy,videoOnly=false}){
 const input=useRef(null),[ratio,setRatio]=useState(''),[width,setWidth]=useState(1600),[msg,setMsg]=useState('');
 async function upload(file){if(!file||busy)return;setMsg('');if(!allowed.includes(file.type)||(videoOnly&&!file.type.startsWith('video/'))||(kind!=='story'&&file.type.startsWith('video/'))||file.size>20971520){setMsg('Use JPEG, PNG, WebP or story video MP4/WebM, up to 20 MB.');return;}
 setBusy(true);try{const f=await prepare(file,ratio,width);const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','video/mp4':'mp4','video/webm':'webm'}[f.type];const path=kind+'/'+crypto.randomUUID()+'.'+ext;const storage=browserDb().storage.from('homepage-media');const {error}=await storage.upload(path,f,{contentType:f.type,upsert:false});if(error)throw error;const {data}=storage.getPublicUrl(path);onUpload(data.publicUrl,f.type.startsWith('video/')?'video':'image');setMsg('Uploaded. Save the draft to attach it.');}catch(e){setMsg(e.message||'Upload failed.');}finally{setBusy(false);}}
 return <div className="hc-upload" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();upload(e.dataTransfer.files[0]);}}><label>Crop <select value={ratio} onChange={e=>setRatio(e.target.value)}><option value="">Original</option><option value="1.7777778">Landscape 16:9</option><option value="1">Square</option><option value="0.5625">Story 9:16</option></select></label><label>Max width <select value={width} onChange={e=>setWidth(Number(e.target.value))}><option value="1600">1600 px</option><option value="1080">1080 px</option><option value="720">720 px</option><option value="0">Original (no resize)</option></select></label><input ref={input} type="file" accept={videoOnly?'video/mp4,video/webm':kind==='story'?allowed.join(','):allowed.slice(0,3).join(',')} onChange={e=>upload(e.target.files[0])} disabled={busy}/><p className="small muted">Drop a file here or choose one. Use approved public media only. Centre crop; no private documents.</p><p role="status">{msg}</p></div>;
}
