'use client';
import {useState} from 'react';
import {activityCsv} from '@/lib/management/activity-summary.mjs';
export function ActivitySummary({summary,lang}){
 const L=(en,hi)=>lang==='hi'?hi:en;
 const [search,setSearch]=useState('');
 const rows=summary?.rows||[];
 const filtered=rows.filter(r=>[r.name,r.employeeId,r.office].some(x=>String(x||'').toLowerCase().includes(search.trim().toLowerCase())));
 function exportCsv(){
  if(!summary?.connected||!summary.period||!filtered.length)return;
  const url=URL.createObjectURL(new Blob(['\uFEFF',activityCsv(filtered,summary.period)],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='THG-activity-'+summary.period.from+'.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 const columns=[['assigned',L('Assigned','सौंपे गए')],['completed',L('Completed status','पूर्ण स्थिति')],['open',L('Open','खुले')],['overdue',L('Overdue open','विलंबित खुले')],['attendanceDays',L('Check-in days','चेक-इन दिन')],['reportDays',L('Report days','रिपोर्ट दिन')]];
 return <section className="dsx-card stack" aria-labelledby="activity-summary"><h2 id="activity-summary">{L('Employee activity summary','कर्मचारी गतिविधि सारांश')}</h2>
 <p>{L('Current IST month:','वर्तमान IST महीना:')} {summary?.period?.from} — {summary?.period?.through}</p>
 {!summary?.connected?<p role="alert">{L('Activity data unavailable. No counts confirmed.','गतिविधि डेटा उपलब्ध नहीं। संख्या की पुष्टि नहीं।')}</p>:<>
 <p className="muted">{L('Counts describe records created this month and their current task status. Older tasks are excluded. Check-in days are not verified attendance or payable days; zero records do not mean absence. No employee rating or ranking is calculated.','गणना इस महीने बने रिकॉर्ड और उनकी वर्तमान कार्य स्थिति की है। पुराने कार्य शामिल नहीं हैं। चेक-इन दिन सत्यापित उपस्थिति या वेतन दिन नहीं हैं; शून्य रिकॉर्ड अनुपस्थिति नहीं है। कर्मचारी रेटिंग या रैंकिंग नहीं की जाती।')}</p>
 <label>{L('Search employee or office','कर्मचारी या कार्यालय खोजें')}<input type="search" value={search} onChange={e=>setSearch(e.target.value)}/></label>
 <button type="button" className="btn btn-ghost" disabled={!filtered.length} onClick={exportCsv}>{L('Export displayed employee records (CSV)','दिखाई गई कर्मचारी प्रविष्टियाँ CSV में निर्यात करें')}</button>
 <p className="muted">{L('Export contains private workforce data. Store and share securely.','निर्यात में निजी कर्मचारी डेटा है। सुरक्षित रखें और साझा करें।')}</p>
 <div style={{overflowX:'auto'}}><table style={{width:'100%',textAlign:'start',borderCollapse:'collapse'}}><thead><tr><th scope="col" style={{padding:8}}>{L('Employee','कर्मचारी')}</th>{columns.map(([key,label])=><th scope="col" key={key} style={{padding:8}}>{label}</th>)}</tr></thead><tbody>{filtered.map(r=><tr key={r.employeeId}><th scope="row" style={{textAlign:'start',padding:8}}>{r.name}<div className="muted">{r.employeeId} · {r.office||'—'}</div></th>{columns.map(([key])=><td key={key} style={{padding:8}}>{r[key]}</td>)}</tr>)}</tbody></table></div>
 <p role="status">{filtered.length} / {rows.length} {L('employee records','कर्मचारी रिकॉर्ड')}</p>
 </>}
 </section>;
}
