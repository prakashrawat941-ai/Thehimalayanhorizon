'use client';
import { useState } from 'react';
import Link from 'next/link';
export function WorkforceDirectory({ directory, role, lang }) {
 const L=(en,hi)=>lang==='hi'?hi:en;
 const [search,setSearch]=useState('');
 const [status,setStatus]=useState('all');
 const [department,setDepartment]=useState('all');
 const rows=directory?.rows||[];
 const depts=[...new Set(rows.map(r=>r.department).filter(Boolean))].sort();
 const q=search.trim().toLowerCase();
 const filtered=rows.filter(r=>(status==='all'||r.employment_status===status)&&(department==='all'||(department==='unassigned'?!r.department:r.department===department))&&(!q||[r.full_name,r.employee_id,r.designation,r.office,r.role,r.department,r.departmentHi].some(v=>String(v||'').toLowerCase().includes(q))));
 const labels={active:L('Active','सक्रिय'),on_leave:L('On leave','छुट्टी पर'),invited:L('Invited','आमंत्रित'),ended:L('Ended','समाप्त'),pending:L('Pending','लंबित'),suspended:L('Suspended','निलंबित'),revoked:L('Revoked','रद्द')};
 const leader=role==='founder'||role==='ceo';
 return <section className="dsx-card stack" aria-labelledby="workforce-directory">
   <h2 id="workforce-directory">{L('Workforce overview','कार्यबल अवलोकन')}</h2>
   <p className="muted">{leader?L('Company directory · current records','कंपनी निर्देशिका · वर्तमान रिकॉर्ड'):L('Only records visible to your authorized role','केवल आपकी अधिकृत भूमिका के रिकॉर्ड')}</p>
   {!directory?.connected?<p role="alert">{L('Directory unavailable. Refresh to retry; no counts are confirmed.','निर्देशिका उपलब्ध नहीं। फिर प्रयास करें; संख्या की पुष्टि नहीं है।')}</p>:<>
     <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(130px,1fr))',gap:12}}>
       {[[L('All visible records','सभी उपलब्ध रिकॉर्ड'),rows.length],[L('Active employment','सक्रिय रोजगार'),rows.filter(r=>r.employment_status==='active').length],[L('On leave status','छुट्टी की स्थिति'),rows.filter(r=>r.employment_status==='on_leave').length],[L('Suspended or revoked access','निलंबित या रद्द एक्सेस'),rows.filter(r=>['suspended','revoked'].includes(r.access_status)).length]].map(([label,n])=><div key={label} className="dsx-card"><p className="muted">{label}</p><strong style={{fontSize:'1.6rem'}}>{n}</strong></div>)}
     </div>
     <p className="muted">{L('These are directory statuses, not live attendance or approved leave balances.','ये निर्देशिका की स्थितियाँ हैं, लाइव उपस्थिति या स्वीकृत छुट्टी शेष नहीं।')}</p>
     <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))',gap:12}}>
       <label className="dsx-fld">{L('Search employees','कर्मचारी खोजें')}<input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder={L('Name or employee ID','नाम या कर्मचारी आईडी')}/></label>
       <label className="dsx-fld">{L('Employment status','रोजगार स्थिति')}<select value={status} onChange={e=>setStatus(e.target.value)}><option value="all">{L('All','सभी')}</option>{['active','on_leave','invited','ended'].map(s=><option key={s} value={s}>{labels[s]}</option>)}</select></label>
       <label className="dsx-fld">{L('Department','विभाग')}<select value={department} onChange={e=>setDepartment(e.target.value)}><option value="all">{L('All','सभी')}</option><option value="unassigned">{L('Unassigned','निर्धारित नहीं')}</option>{depts.map(d=><option key={d} value={d}>{d}</option>)}</select></label>
     </div>
     <p role="status">{filtered.length} / {rows.length} {L('records','रिकॉर्ड')}</p>
     <div style={{overflowX:'auto'}}><table style={{width:'100%',textAlign:'start',borderCollapse:'collapse'}}><thead><tr>{[L('Employee','कर्मचारी'),L('Role / designation','भूमिका / पद'),L('Department / office','विभाग / कार्यालय'),L('Employment','रोजगार'),L('Access','एक्सेस')].map(v=><th key={v} scope="col" style={{textAlign:'start',padding:10}}>{v}</th>)}</tr></thead>
     <tbody>{filtered.map(r=><tr key={r.id}><td style={{padding:10}}><strong>{r.full_name}</strong><div className="muted">{r.employee_id}</div></td><td style={{padding:10}}>{r.role}<div>{r.designation||'—'}</div></td><td style={{padding:10}}>{(lang==='hi'?r.departmentHi||r.department:r.department)||'—'}<div>{r.office||'—'}</div></td><td style={{padding:10}}>{labels[r.employment_status]||'—'}</td><td style={{padding:10}}>{labels[r.access_status]||'—'}</td></tr>)}</tbody></table></div>
     {!filtered.length&&<p>{L('No matching records.','कोई मिलते रिकॉर्ड नहीं।')}</p>}
     <button type="button" className="btn btn-ghost" onClick={()=>{setSearch('');setStatus('all');setDepartment('all')}}>{L('Clear filters','फ़िल्टर हटाएँ')}</button>
   </>}
   {role==='founder'&&<Link href="/founder/access" className="btn btn-ghost">{L('Manage account access','अकाउंट एक्सेस प्रबंधित करें')}</Link>}
 </section>;
}
