'use client';
import { useEffect,useState,useTransition } from 'react';
import { recordAttendance } from '@/app/(management)/management/dashboard-actions';
import { browserDb } from '@/lib/supabase/client';

function dateIST(){const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(x=>[x.type,x.value]));return [p.year,p.month,p.day].join('-');}
function timeIST(value){return value?new Date(value).toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'}):'—';}
export default function Attendance({lang}) {
 const L=(en,hi)=>lang==='hi'?hi:en;
 const [busy,start]=useTransition();const [message,setMessage]=useState('');const [row,setRow]=useState(null);const [loaded,setLoaded]=useState(false);
 async function refresh(){
   setLoaded(false);
   try{
     const db=browserDb();const {data:auth,error:authError}=await db.auth.getUser();
     if(authError||!auth?.user)throw new Error('Unauthorized');
     const {data,error}=await db.from('management_work').select('id,created_at,management_events(action,happened_at)').eq('owner_id',auth.user.id).eq('kind','attendance').eq('work_day',dateIST()).maybeSingle();
     if(error)throw error;
     setRow(data);setLoaded(true);
   }catch{setRow(null);setLoaded(false);setMessage(L('Attendance unavailable. Refresh and try again.','उपस्थिति उपलब्ध नहीं। फिर प्रयास करें।'));}
 }
 useEffect(()=>{refresh();},[]);
 const end=row?.management_events?.find(e=>e.action==='attendance_checkout')?.happened_at;
 const mins=end&&row?.created_at?Math.max(0,Math.floor((Date.parse(end)-Date.parse(row.created_at))/60000)):null;
 function act(checkout){
   if(!loaded||busy)return;
   setMessage('');
   start(async()=>{
     try{
       const r=checkout?await browserDb().rpc('attendance_checkout'):await recordAttendance();
       if(checkout?r.error:!r.ok)throw new Error('Not confirmed');
       await refresh();
     }catch{setMessage(L('Action not confirmed. Refresh before retrying.','कार्रवाई की पुष्टि नहीं हुई। फिर प्रयास से पहले रिफ्रेश करें।'));await refresh();}
   });
 }
 return <section className="dsx-card stack"><h2>{L('Attendance today','आज की उपस्थिति')}</h2>
 <p>{L('One check-in and check-out per IST calendar day. Location is not verified.','IST दिन में एक चेक-इन और चेक-आउट। स्थान सत्यापित नहीं है।')}</p>
 {loaded?<><dl><dt>{L('Check-in','चेक-इन')}</dt><dd>{timeIST(row?.created_at)}</dd><dt>{L('Check-out','चेक-आउट')}</dt><dd>{timeIST(end)}</dd><dt>{L('Elapsed time (not payroll hours)','बीता समय (वेतन घंटे नहीं)')}</dt><dd>{mins===null?'—':Math.floor(mins/60)+'h '+mins%60+'m'}</dd></dl>
 {!row?<button className="btn" disabled={busy} onClick={()=>act(false)}>{L('Check in','चेक-इन')}</button>:!end?<button className="btn" disabled={busy} onClick={()=>act(true)}>{L('Check out','चेक-आउट')}</button>:<p role="status">{L('Attendance completed','उपस्थिति पूर्ण')}</p>}</>:<p role="status">{L('Attendance not confirmed','उपस्थिति की पुष्टि नहीं')}</p>}
 <button className="btn btn-ghost" disabled={busy} onClick={()=>start(refresh)}>{L('Refresh attendance','उपस्थिति रिफ्रेश करें')}</button>
 {message&&<p role="alert">{message}</p>}</section>;
}
