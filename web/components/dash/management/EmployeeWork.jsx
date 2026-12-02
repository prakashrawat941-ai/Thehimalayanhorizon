'use client';
import {useState,useTransition,useRef} from 'react';
import {useRouter} from 'next/navigation';
import {browserDb} from '@/lib/supabase/client';
const todayIST=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(x=>[x.type,x.value]));return [p.year,p.month,p.day].join('-');};

// The database has UNIQUE(owner_id,request_key). Reconcile that exact record after
// any submission outcome, including an ambiguous transport failure.
async function submitConfirmedWork(attempt){
 const db=browserDb();
 const {data:auth,error:authError}=await db.auth.getUser();
 if(authError||!auth?.user)throw Error('Session unavailable');
 if(attempt.day!==todayIST())throw Error('Attempt date changed; reload records');
 try{
   await db.rpc('management_submit',{...attempt.params,p_request:attempt.key});
 }catch{/* The server may have committed before the response was lost. */}
 const {data:row,error}=await db.from('management_work')
  .select('id,kind,subject,assignee,due_date,work_day')
  .eq('owner_id',auth.user.id).eq('request_key',attempt.key).maybeSingle();
 if(error||!row?.id||row.kind!==attempt.params.p_kind||row.subject!==attempt.params.p_subject
   ||(row.assignee||null)!==(attempt.params.p_assignee||null)
   ||(row.due_date||null)!==(attempt.params.p_due||null)
   ||(row.kind==='report'&&row.work_day!==attempt.day))throw Error('Submission not confirmed');
 return {data:row.id,error:null};
}
function makeAttempt(params){return {key:crypto.randomUUID(),day:todayIST(),params};}
function sameAttempt(attempt,params){return attempt.day===todayIST()&&JSON.stringify(attempt.params)===JSON.stringify(params);}

export function EmployeeWork({lang,rows,connected,active}){
 const L=(en,hi)=>lang==='hi'?hi:en;
 const router=useRouter();const [busy,start]=useTransition();const [msg,setMsg]=useState('');const [report,setReport]=useState('');const [notes,setNotes]=useState({});const [selected,setSelected]=useState('');const reportKey=useRef(null);
 const tasks=rows.filter(r=>['task','email','operation'].includes(r.kind));const reports=rows.filter(r=>r.kind==='report');
 const today=todayIST();const reported=reports.some(r=>r.work_day===today);
 function run(action,onSaved){if(busy||!active||!connected)return;setMsg('');start(async()=>{try{const result=await action();if(result.error)throw result.error;onSaved?.();setSelected('');setMsg(L('Saved. Refresh to see current records.','सहेजा गया। वर्तमान रिकॉर्ड के लिए रिफ्रेश करें।'));router.refresh();}catch{setMsg(L('Action not confirmed. Refresh before retrying.','कार्रवाई की पुष्टि नहीं हुई। फिर प्रयास से पहले रिफ्रेश करें।'));}});}
 return <section className="dsx-card stack"><h2>{L('My work & daily report','मेरे कार्य और दैनिक रिपोर्ट')}</h2>
 {!connected?<p role="alert">{L('Work records unavailable.','कार्य रिकॉर्ड उपलब्ध नहीं।')}</p>:<>
 <p>{L('Open assigned work','खुले सौंपे गए कार्य')}: {tasks.filter(t=>t.status==='open').length}</p>
 {tasks.map(t=><article key={t.id} className="dsx-card stack"><strong>{t.subject}</strong><p>{L('Deadline','अंतिम तिथि')}: {t.due_date||'—'} · {L('Status','स्थिति')}: {t.status}{t.status==='open'&&t.due_date&&t.due_date<today?' · '+L('Overdue','समय सीमा पार'):''}</p>
 {t.status==='open'&&active&&<>{selected===t.id?<form className="stack" onSubmit={e=>{e.preventDefault();const note=(notes[t.id]||'').trim();if(note)run(()=>browserDb().rpc('management_decide',{p_id:t.id,p_action:'completed',p_note:note}));}}><label>{L('Completion note','कार्य पूर्णता नोट')}<textarea required maxLength={500} value={notes[t.id]||''} onChange={e=>setNotes({...notes,[t.id]:e.target.value})}/></label><button className="btn" disabled={busy}>{L('Mark completed','पूर्ण करें')}</button><button type="button" className="btn btn-ghost" disabled={busy} onClick={()=>setSelected('')}>{L('Cancel','रद्द करें')}</button></form>:<button type="button" className="btn btn-ghost" disabled={busy} onClick={()=>setSelected(t.id)}>{L('Complete task','कार्य पूरा करें')}</button>}</>}
 </article>)}
 {!tasks.length&&<p>{L('No assigned tasks in this view.','इस सूची में कोई सौंपा गया कार्य नहीं।')}</p>}
 <h3>{L('Daily work report','दैनिक कार्य रिपोर्ट')}</h3>
 {reported?<p>{L('Today’s report is recorded.','आज की रिपोर्ट दर्ज है।')}</p>:active&&<form className="stack" onSubmit={e=>{e.preventDefault();const subject=report.trim();if(!subject||subject.length>180||busy||!connected||!active)return;const params={p_kind:'report',p_subject:subject};if(reportKey.current&&!sameAttempt(reportKey.current,params)){setMsg(L('Previous report not confirmed. Restore the original text and retry, or reload today’s record.','पिछली रिपोर्ट की पुष्टि नहीं हुई। मूल विवरण के साथ फिर प्रयास करें या आज का रिकॉर्ड रीलोड करें।'));return;}reportKey.current??=makeAttempt(params);run(()=>submitConfirmedWork(reportKey.current),()=>{reportKey.current=null;setReport('');});}}><label>{L('Work summary (maximum 180 characters)','कार्य सारांश (अधिकतम 180 अक्षर)')}<textarea required maxLength={180} value={report} onChange={e=>setReport(e.target.value)}/></label><button className="btn" disabled={busy}>{L('Submit today’s report','आज की रिपोर्ट भेजें')}</button></form>}
 {reports.map(r=><p key={r.id}><strong>{r.work_day}</strong> — {r.subject}</p>)}
 </>}
 {!active&&<p>{L('Active employee access is required for actions.','कार्रवाई के लिए सक्रिय कर्मचारी एक्सेस आवश्यक है।')}</p>}
 {msg&&<p role="status">{msg}</p>}
 <button type="button" className="btn btn-ghost" onClick={()=>router.refresh()} disabled={busy}>{L('Refresh work','कार्य रिफ्रेश करें')}</button></section>;
}
export function AssignTeamTask({lang,employees,connected}){
 const L=(en,hi)=>lang==='hi'?hi:en;const router=useRouter();const [assignee,setAssignee]=useState('');const [subject,setSubject]=useState('');const [due,setDue]=useState('');const [busy,start]=useTransition();const [msg,setMsg]=useState('');const key=useRef(null);
 function submit(e){
  e.preventDefault();const trimmed=subject.trim();
  if(!connected||busy||!employees.some(x=>x.user_id===assignee)||!trimmed||trimmed.length>180||!/^\d{4}-\d{2}-\d{2}$/.test(due)||due<todayIST())return;
  const params={p_kind:'task',p_subject:trimmed,p_assignee:assignee,p_due:due};
  if(key.current&&!sameAttempt(key.current,params)){setMsg(L('Previous assignment not confirmed. Restore its original details and retry or reload and inspect the task list.','पिछले कार्य की पुष्टि नहीं हुई। मूल विवरण के साथ फिर प्रयास करें या कार्य सूची रीलोड करें।'));return;}
  setMsg('');key.current??=makeAttempt(params);
  start(async()=>{try{
   await submitConfirmedWork(key.current);
   setMsg(L('Task assignment confirmed.','कार्य सौंपने की पुष्टि हुई।'));
   setSubject('');setAssignee('');setDue('');key.current=null;router.refresh();
  }catch{setMsg(L('Assignment not confirmed. Retry the same details or check the task list before reloading.','कार्य की पुष्टि नहीं हुई। उन्हीं विवरणों के साथ फिर प्रयास करें या रीलोड से पहले सूची जाँचें।'));}});
 }

 return <section className="dsx-card stack"><h2>{L('Assign employee task','कर्मचारी को कार्य सौंपें')}</h2>{!connected?<p role="alert">{L('Employee directory unavailable.','कर्मचारी निर्देशिका उपलब्ध नहीं।')}</p>:<form className="stack" onSubmit={submit}><label>{L('Active employee','सक्रिय कर्मचारी')}<select required value={assignee} onChange={e=>setAssignee(e.target.value)}><option value="">{L('Select','चुनें')}</option>{employees.map(e=><option key={e.user_id} value={e.user_id}>{e.full_name} · {e.employee_id}</option>)}</select></label><label>{L('Task summary','कार्य सारांश')}<input required maxLength={180} value={subject} onChange={e=>setSubject(e.target.value)}/></label><label>{L('Due date (IST)','अंतिम तिथि (IST)')}<input required type="date" min={todayIST()} value={due} onChange={e=>setDue(e.target.value)}/></label><button className="btn" disabled={busy||!employees.length}>{L('Assign task','कार्य सौंपें')}</button></form>}{msg&&<p role="status">{msg}</p>}</section>;
}
