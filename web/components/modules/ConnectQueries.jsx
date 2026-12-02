'use client';
import {useState,useTransition,useRef} from 'react';
import {useRouter} from 'next/navigation';
import {browserDb} from '@/lib/supabase/client';
export function ConnectQueries({role,userId,rows,connected,lang}){
 const L=(en,hi)=>lang==='hi'?hi:en;
 const router=useRouter(),[busy,start]=useTransition(),[subject,setSubject]=useState(''),[body,setBody]=useState(''),[reply,setReply]=useState(''),[selected,setSelected]=useState(null),[msg,setMsg]=useState('');
 const key=useRef(null);
 const canRaise=['employee','ceo','co_founder'].includes(role);
 function run(action,after){if(busy||!connected)return;setMsg('');start(async()=>{try{const {error}=await action();if(error)throw error;after();setMsg(L('Saved. Refresh for latest records.','सहेजा गया। नवीनतम रिकॉर्ड के लिए रिफ्रेश करें।'));router.refresh();}catch{setMsg(L('Action not confirmed. Refresh before retrying.','कार्रवाई की पुष्टि नहीं हुई। फिर प्रयास से पहले रिफ्रेश करें।'));}});}
 return <section className="dsx-card stack"><h2>{L('THG Connect — Raise Query','THG कनेक्ट — प्रश्न भेजें')}</h2>
 <p className="muted">{L('Directed internal queries with one response. Only the participants can view the conversation. Do not include passwords or credentials.','एक उत्तर वाले निजी आंतरिक प्रश्न। केवल संबंधित व्यक्ति बातचीत देख सकते हैं। पासवर्ड या क्रेडेंशियल न लिखें।')}</p>
 {!connected?<p role="alert">{L('Query service unavailable.','प्रश्न सेवा उपलब्ध नहीं।')}</p>:<>
 {canRaise&&<form className="stack" onSubmit={e=>{e.preventDefault();if(subject.trim().length<3||body.trim().length<3)return;key.current??=crypto.randomUUID();run(()=>browserDb().rpc('thg_connect_raise',{p_subject:subject.trim(),p_body:body.trim(),p_request_key:key.current}),()=>{setSubject('');setBody('');key.current=null;});}}>
 <p>{L('Recipient','प्राप्तकर्ता')}: {role==='employee'?'CEO':'Founder'}</p>
 <label>{L('Subject','विषय')}<input required minLength={3} maxLength={120} disabled={busy} value={subject} onChange={e=>setSubject(e.target.value)}/></label>
 <label>{L('Your query','आपका प्रश्न')}<textarea required minLength={3} maxLength={2000} disabled={busy} value={body} onChange={e=>setBody(e.target.value)}/></label>
 <button className="btn" disabled={busy}>{L('Send query','प्रश्न भेजें')}</button></form>}
 <h3>{L('My queries','मेरे प्रश्न')}</h3>
 {rows.map(q=><article key={q.id} className="dsx-card stack"><strong>{q.subject}</strong><p className="muted">{q.sender_role} → {q.recipient_role} · {new Date(q.created_at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})}</p><p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{q.body}</p><p>{q.reply?L('Answered','उत्तर दिया'):L('Awaiting response','उत्तर लंबित')}</p>
 {q.reply&&<p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{q.reply}</p>}
 {!q.reply&&q.recipient_id===userId&&(selected===q.id?<form className="stack" onSubmit={e=>{e.preventDefault();if(reply.trim().length<3)return;run(()=>browserDb().rpc('thg_connect_reply',{p_id:q.id,p_reply:reply.trim()}),()=>{setReply('');setSelected(null)});}}><label>{L('Response','उत्तर')}<textarea required minLength={3} maxLength={2000} disabled={busy} value={reply} onChange={e=>setReply(e.target.value)}/></label><button className="btn" disabled={busy}>{L('Send response','उत्तर भेजें')}</button><button type="button" className="btn btn-ghost" disabled={busy} onClick={()=>{setSelected(null);setReply('')}}>{L('Cancel','रद्द करें')}</button></form>:<button className="btn btn-ghost" disabled={busy} onClick={()=>{setSelected(q.id);setReply('')}}>{L('Reply','उत्तर दें')}</button>)}
 </article>)}
 {!rows.length&&<p>{L('No queries in this view.','इस सूची में कोई प्रश्न नहीं।')}</p>}
 </>}
 {msg&&<p role="status">{msg}</p>}
 <button type="button" className="btn btn-ghost" disabled={busy} onClick={()=>router.refresh()}>{L('Refresh','रिफ्रेश करें')}</button></section>;
}
