'use client';
import {useState,useTransition,useRef,useEffect} from 'react';
import {useRouter} from 'next/navigation';
import {browserDb} from '@/lib/supabase/client';
export function ConnectQueries({role,userId,rows,connected,lang}){
 const L=(en,hi)=>lang==='hi'?hi:en;
 const router=useRouter(),[busy,start]=useTransition(),[subject,setSubject]=useState(''),[body,setBody]=useState(''),[reply,setReply]=useState(''),[selected,setSelected]=useState(null),[msg,setMsg]=useState('');
 const key=useRef(null);
 const [recipients,setRecipients]=useState(null),[recipient,setRecipient]=useState(''),[recipientError,setRecipientError]=useState(false);
 const canRaise=['employee','ceo','co_founder'].includes(role);
 useEffect(()=>{
  if(!connected||!canRaise)return;
  let active=true;
  setRecipients(null);setRecipientError(false);
  browserDb().rpc('thg_connect_recipients').then(({data,error})=>{
   if(!active)return;
   if(error||!Array.isArray(data)){setRecipientError(true);setRecipients([]);return;}
   setRecipients(data);
  }).catch(()=>{if(active){setRecipientError(true);setRecipients([]);}});
  return ()=>{active=false;};
 },[connected,canRaise,role,userId]);
 function run(action,after){if(busy||!connected)return;setMsg('');start(async()=>{try{const {error}=await action();if(error)throw error;after();setMsg(L('Saved. Refresh for latest records.','सहेजा गया। नवीनतम रिकॉर्ड के लिए रिफ्रेश करें।'));router.refresh();}catch{setMsg(L('Action not confirmed. Refresh before retrying.','कार्रवाई की पुष्टि नहीं हुई। फिर प्रयास से पहले रिफ्रेश करें।'));}});}
 return <section className="dsx-card stack"><h2>{L('THG Connect — Raise Query','THG कनेक्ट — प्रश्न भेजें')}</h2>
 <p className="muted">{L('Directed internal queries with one response. Only the participants can view the conversation. Do not include passwords or credentials.','एक उत्तर वाले निजी आंतरिक प्रश्न। केवल संबंधित व्यक्ति बातचीत देख सकते हैं। पासवर्ड या क्रेडेंशियल न लिखें।')}</p>
 {!connected?<p role="alert">{L('Query service unavailable.','प्रश्न सेवा उपलब्ध नहीं।')}</p>:<>
 {canRaise&&<form className="stack" onSubmit={e=>{
 e.preventDefault();
 const s=subject.trim(),b=body.trim();
 if(busy||!connected||!recipients?.some(r=>r.recipient_id===recipient)||s.length<3||s.length>120||b.length<3||b.length>2000)return;
 const params={p_subject:s,p_body:b,p_recipient_id:recipient};
 if(key.current&&JSON.stringify(key.current.params)!==JSON.stringify(params)){setMsg(L('Previous send not confirmed. Restore original recipient and text to retry, or reload and inspect your queries.','पिछले संदेश की पुष्टि नहीं हुई। मूल प्राप्तकर्ता और संदेश के साथ पुनः प्रयास करें या सूची जाँचें।'));return;}
 key.current??={params,key:crypto.randomUUID()};
 run(async()=>{
   const result=await browserDb().rpc('thg_connect_raise',{...key.current.params,p_request_key:key.current.key});
   if(result.error||typeof result.data!=='string')throw Error('Query not confirmed');
   return result;
 },()=>{setSubject('');setBody('');setRecipient('');key.current=null;});
 }}>
 <label>{L('Select recipient','प्राप्तकर्ता चुनें')} · {role==='employee'?'CEO':'Founder'}
 <select required value={recipient} disabled={busy||!recipients?.length} onChange={e=>setRecipient(e.target.value)}>
 <option value="">{L('Choose an active recipient','सक्रिय प्राप्तकर्ता चुनें')}</option>
 {(recipients||[]).map(r=><option key={r.recipient_id} value={r.recipient_id}>{r.display_name} · {r.employee_code}</option>)}
 </select></label>
 {recipientError?<p role="alert">{L('Recipient directory unavailable.','प्राप्तकर्ता निर्देशिका उपलब्ध नहीं।')}</p>:recipients===null?<p role="status">{L('Loading eligible recipients…','योग्य प्राप्तकर्ता लोड हो रहे हैं…')}</p>:!recipients.length?<p>{L('No eligible recipient available.','कोई योग्य प्राप्तकर्ता उपलब्ध नहीं।')}</p>:null}
 <label>{L('Subject','विषय')}<input required minLength={3} maxLength={120} disabled={busy} value={subject} onChange={e=>setSubject(e.target.value)}/></label>
 <label>{L('Your query','आपका प्रश्न')}<textarea required minLength={3} maxLength={2000} disabled={busy} value={body} onChange={e=>setBody(e.target.value)}/></label>
 <button className="btn" disabled={busy||!recipients?.some(r=>r.recipient_id===recipient)}>{L('Send query','प्रश्न भेजें')}</button></form>}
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
