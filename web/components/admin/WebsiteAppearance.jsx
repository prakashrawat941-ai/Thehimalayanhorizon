'use client';
import {useState} from 'react';
import {useRouter} from 'next/navigation';
import {browserDb} from '@/lib/supabase/client';
import {SITE_PRESETS,normalizeSitePreset} from '@/lib/admin-cms.mjs';
export function WebsiteAppearance({initial,lang}){
 const L=(en,hi)=>lang==='hi'?hi:en,router=useRouter();
 const [current,setCurrent]=useState(normalizeSitePreset(initial)),[selected,setSelected]=useState(normalizeSitePreset(initial)),[busy,setBusy]=useState(false),[msg,setMsg]=useState('');
 const p=SITE_PRESETS[selected];
 async function save(){if(busy||selected===current||!window.confirm('Publish this appearance to the public website?'))return;setBusy(true);setMsg('');try{const {data,error}=await browserDb().from('site_settings').upsert({key:'public_appearance',value:{preset:selected}},{onConflict:'key'}).select('key').single();if(error||!data)throw error||new Error('Not saved');setCurrent(selected);setMsg('Appearance published.');router.refresh();}catch(e){setMsg(e.message||'Unable to publish.');}finally{setBusy(false)}}
 return <section className="ds-panel stack"><h2>{L('Public website theme','सार्वजनिक वेबसाइट थीम')}</h2><p>{L('Current: ','अभी: ')}{SITE_PRESETS[current].label}</p><div className="row-actions" role="group" aria-label="Appearance presets">{Object.entries(SITE_PRESETS).map(([k,v])=><button type="button" className="btn btn-ghost" key={k} aria-pressed={selected===k} onClick={()=>setSelected(k)}>{v.label}</button>)}</div><div style={{background:p.paper,color:p.dark,border:'1px solid #cbd5e1',borderRadius:14,padding:18}}><img src="/img/brand/ghumo-pahad.webp" width="180" alt="Ghumo Pahad"/><h3>Discover Uttarakhand</h3><p>Preview only — your approved logo stays unchanged.</p><span style={{background:p.primary,color:'white',padding:10,borderRadius:8,display:'inline-block'}}>Explore destinations</span></div><button type="button" className="btn" disabled={busy||selected===current} onClick={save}>{L('Publish theme','थीम प्रकाशित करें')}</button><p role="status">{msg}</p></section>
}
