'use client';
import {useState} from 'react';
import Link from 'next/link';
export function VillageOfficeDirectory({directory,role,lang}){
 const L=(en,hi)=>lang==='hi'?hi:en;
 const [query,setQuery]=useState(''),[status,setStatus]=useState('all');
 const rows=directory?.rows||[];
 const visible=rows.filter(o=>(status==='all'||o.status===status)&&[o.name,o.public_id,o.village,o.district,o.state,o.post].some(v=>String(v||'').toLowerCase().includes(query.trim().toLowerCase())));
 return <section className="dsx-card stack" aria-labelledby="office-directory"><h2 id="office-directory">{L('Village office directory','ग्राम कार्यालय निर्देशिका')}</h2>
 <p className="muted">{L('Office records and staff allocations; not live location or attendance.','कार्यालय रिकॉर्ड और स्टाफ़ आवंटन; लाइव स्थान या उपस्थिति नहीं।')}</p>
 {!directory?.connected?<p role="alert">{L('Office data unavailable; no counts confirmed.','कार्यालय डेटा उपलब्ध नहीं; संख्या की पुष्टि नहीं।')}</p>:<>
 <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(140px,1fr))',gap:12}}>
 {[[L('Office records','कार्यालय रिकॉर्ड'),rows.length],[L('Active office records','सक्रिय कार्यालय रिकॉर्ड'),rows.filter(o=>o.status==='active').length],[L('Unassigned staff records','बिना आवंटन वाले कर्मचारी'),directory.unassigned]].map(([label,value])=><div className="dsx-card" key={label}><p className="muted">{label}</p><strong style={{fontSize:'1.5rem'}}>{value}</strong></div>)}
 </div>
 <label>{L('Search office','कार्यालय खोजें')}<input type="search" value={query} onChange={e=>setQuery(e.target.value)}/></label>
 <label>{L('Status','स्थिति')}<select value={status} onChange={e=>setStatus(e.target.value)}><option value="all">{L('All','सभी')}</option>{['draft','active','suspended','closed'].map(s=><option key={s} value={s}>{s}</option>)}</select></label>
 {visible.map(o=><article key={o.id} className="dsx-card stack"><strong>{o.name}</strong><p>{o.public_id} · {o.status}</p><p>{[o.village,o.post,o.district,o.state].filter(Boolean).join(', ')}</p><h3>{L('Allocated staff records','आवंटित कर्मचारी रिकॉर्ड')} ({o.staff.length})</h3>{o.staff.length?<ul>{o.staff.map(e=><li key={e.employeeId}>{e.name} · {e.employeeId} · {e.employment} / {e.access}</li>)}</ul>:<p>{L('No staff allocations found.','कोई कर्मचारी आवंटन नहीं मिला।')}</p>}</article>)}
 {!visible.length&&<p>{L('No matching office records. Planned offices are not counted until recorded.','कोई मिलता कार्यालय रिकॉर्ड नहीं। नियोजित कार्यालय रिकॉर्ड होने तक नहीं गिने जाते।')}</p>}
 <p role="status">{visible.length} / {rows.length} {L('office records','कार्यालय रिकॉर्ड')}</p>
 </>}
 <Link className="btn btn-ghost" href={role==='founder'?'/founder/approval-center':'/ceo/approval-center'}>{L('Open office approval workflow','कार्यालय अनुमोदन वर्कफ़्लो खोलें')}</Link>
 </section>;
}
