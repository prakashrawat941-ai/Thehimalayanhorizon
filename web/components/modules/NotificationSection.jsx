'use client';
import Link from 'next/link';
import {useState,useTransition} from 'react';
import {useRouter} from 'next/navigation';
import {markManagementNotificationRead} from '@/app/(management)/management/notification-actions';
const allowedPaths={
 founder:['/founder/approval-center','/founder/connect'],
 ceo:['/ceo/approval-center','/ceo/connect'],
 co_founder:['/co-founder/approval-center','/co-founder/connect'],
 employee:['/employee']
};
export function NotificationSection({inbox,role,lang}){
 const L=(en,hi)=>lang==='hi'?hi:en;
 const router=useRouter();
 const [onlyUnread,setOnlyUnread]=useState(false),[busy,start]=useTransition(),[notice,setNotice]=useState('');
 const rows=inbox?.rows||[],unread=rows.filter(r=>!r.read_at);
 const visible=onlyUnread?unread:rows;
 const format=new Intl.DateTimeFormat(lang==='hi'?'hi-IN':'en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'});
 function mark(id){
  if(busy)return;setNotice('');
  start(async()=>{try{const r=await markManagementNotificationRead(role,id);if(!r?.ok)throw Error('Read status not confirmed');router.refresh();}catch{setNotice(L('Read status could not be confirmed. Refresh and retry.','पढ़ने की स्थिति की पुष्टि नहीं हुई। रिफ्रेश करके फिर प्रयास करें।'));}});
 }
 if(!inbox?.connected)return <p role="alert">{L('Notifications are unavailable.','सूचनाएँ उपलब्ध नहीं हैं।')}</p>;
 return <section className="stack">
 <p>{unread.length} {L('unread in latest 50 records','नवीनतम 50 रिकॉर्ड में अपठित')}</p>
 <label><input type="checkbox" checked={onlyUnread} onChange={e=>setOnlyUnread(e.target.checked)}/> {L('Unread only','केवल अपठित')}</label>
 <ul className="ui-timeline">{visible.map(row=><li key={row.id}>
 <strong>{allowedPaths[role]?.includes(row.link)?<Link href={row.link}>{row.title}</Link>:row.title}</strong>
 {!row.read_at&&<span> · {L('Unread','अपठित')}</span>}
 {row.body&&<p style={{overflowWrap:'anywhere'}}>{row.body}</p>}
 <time dateTime={row.created_at}>{format.format(new Date(row.created_at))}</time>
 {!row.read_at&&<button type="button" className="btn btn-ghost" disabled={busy} onClick={()=>mark(row.id)}>{L('Mark read','पढ़ा हुआ चिह्नित करें')}</button>}
 </li>)}</ul>
 {!visible.length&&<p>{L('No notifications in this view.','इस सूची में कोई सूचना नहीं।')}</p>}
 {notice&&<p role="alert">{notice}</p>}
 <button type="button" className="btn btn-ghost" disabled={busy} onClick={()=>router.refresh()}>{L('Refresh','रिफ्रेश करें')}</button>
 </section>;
}
