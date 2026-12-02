import Link from 'next/link';
import {redirect} from 'next/navigation';
import {randomUUID} from 'node:crypto';
import {requireManagement} from '@/lib/management/guard';
import {getT} from '@/lib/i18n/server';
import Mfa from '../../management/Mfa';

export const dynamic='force-dynamic';
export const metadata={title:'Employee leave',robots:{index:false,follow:false}};
const enabled=()=>process.env.THG_LEAVE_REQUESTS==='enabled';
const path='/employee/leave';
const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const dateValue=v=>{
 if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return null;
 const t=Date.parse(v+'T00:00:00Z');
 return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===v?t:null;
};
const todayIST=()=>new Date(Date.now()+19800000).toISOString().slice(0,10);
const clean=(form,key)=>typeof form.get(key)==='string'?form.get(key).trim():'';
async function submit(form){
 'use server';
 if(!enabled())redirect(path+'?result=unavailable');
 const {db,user,mfaNeeded}=await requireManagement('employee',path);
 if(mfaNeeded)redirect(path);
 const start=clean(form,'start'),end=clean(form,'end'),reason=clean(form,'reason'),key=clean(form,'key');
 const s=dateValue(start),e=dateValue(end);
 if(s===null||e===null||start<todayIST()||e<s||(e-s)/86400000>89||reason.length<10||reason.length>300||!uuid.test(key))redirect(path+'?result=invalid');
 const identity=await db.from('employees').select('id').eq('user_id',user.id).eq('role','employee').eq('access_status','active').maybeSingle();
 if(identity.error||!identity.data?.id)redirect(path+'?result=unavailable');
 const {data,error}=await db.rpc('approval_submit',{
  p_category:'leave',p_title:'Leave: '+start+' to '+end,p_reason:reason,p_risk:'low',
  p_resource_type:'employee',p_resource_id:identity.data.id,p_payload:{startDate:start,endDate:end},p_changes:[],p_idempotency_key:key
 });
 if(error||!uuid.test(data?.uuid||'')||data.category!=='leave')redirect(path+'?result=unconfirmed');
 const {data:record,error:readError}=await db.from('approval_requests').select('id,payload,reason').eq('id',data.uuid).eq('category','leave').eq('requester_id',user.id).maybeSingle();
 if(readError||record?.payload?.startDate!==start||record?.payload?.endDate!==end||record?.reason!==reason)redirect(path+'?result=unconfirmed');
 redirect(path+'?record='+record.id);
}
async function withdraw(form){
 'use server';
 if(!enabled())redirect(path+'?result=unavailable');
 const {db,user,mfaNeeded}=await requireManagement('employee',path);
 if(mfaNeeded)redirect(path);
 const id=clean(form,'id'),note=clean(form,'note'),version=Number(clean(form,'version'));
 if(!uuid.test(id)||!Number.isSafeInteger(version)||version<1||version>2147483647||note.length<3||note.length>300)redirect(path+'?result=invalid');
 const {data:row,error:lookupError}=await db.from('approval_requests').select('id,status,version').eq('id',id).eq('category','leave').eq('requester_id',user.id).maybeSingle();
 if(lookupError||row?.version!==version||!['pending_ceo','pending_founder','revision_required'].includes(row.status))redirect(path+'?result=unconfirmed');
 const {data,error}=await db.rpc('approval_decide',{p_id:id,p_decision:'withdraw',p_note:note,p_expected_version:version,p_idempotency_key:id+':'+version+':withdraw'});
 if(error||data?.status!=='withdrawn')redirect(path+'?result=unconfirmed');
 redirect(path+'?record='+id);
}
export default async function LeavePage({searchParams}){
 const {db,user,mfaNeeded}=await requireManagement('employee',path);
 const {L,lang}=await getT();
 if(mfaNeeded)return <Mfa lang={lang}/>;
 if(!enabled())return <main className="container stack"><Link href="/employee">{L('Back to workspace','कार्यक्षेत्र पर लौटें')}</Link><p>{L('Leave applications are not enabled yet.','अवकाश आवेदन अभी चालू नहीं हैं।')}</p></main>;
 const params=await searchParams;
 const result=params?.result;
 const messages={submitted:L('Submission confirmed. See the current record below.','आवेदन की पुष्टि हुई। नीचे वर्तमान रिकॉर्ड देखें।'),withdrawn:L('Withdrawal confirmed.','वापसी की पुष्टि हुई।'),invalid:L('Check the dates and reason.','तिथि और कारण जाँचें।'),unconfirmed:L('Outcome not confirmed. Inspect your requests before retrying.','परिणाम की पुष्टि नहीं हुई। फिर प्रयास से पहले अनुरोध देखें।'),unavailable:L('Leave service unavailable.','अवकाश सेवा उपलब्ध नहीं।')};
 const {data,error}=await db.from('approval_requests').select('id,public_id,status,payload,version,submitted_at').eq('requester_id',user.id).eq('category','leave').order('submitted_at',{ascending:false}).order('id',{ascending:false}).limit(50);
 const labels={pending_ceo:L('CEO review pending','CEO समीक्षा लंबित'),pending_founder:L('Founder review pending','संस्थापक समीक्षा लंबित'),approved:L('Leave approved (decision recorded)','अवकाश स्वीकृत'),revision_required:L('Withdraw and submit corrected request','वापस लेकर संशोधित आवेदन भेजें'),rejected:L('Rejected','अस्वीकृत'),withdrawn:L('Withdrawn','वापस लिया गया')};
 return <main className="container stack">
 <Link href="/employee">{L('Back to workspace','कार्यक्षेत्र पर लौटें')}</Link><h1>{L('My leave requests','मेरे अवकाश आवेदन')}</h1>
 <p>{L('Calendar dates only. This does not calculate paid leave, salary or attendance deductions. Do not enter private medical details.','केवल कैलेंडर तिथियाँ। इससे सवेतन अवकाश, वेतन या उपस्थिति कटौती की गणना नहीं होती। निजी चिकित्सा जानकारी न लिखें।')}</p>
 {typeof result==='string'&&!['submitted','withdrawn'].includes(result)&&Object.hasOwn(messages,result)&&<p role="status">{messages[result]}</p>}
 {!error&&typeof params?.record==='string'&&uuid.test(params.record)&&data?.some(r=>r.id===params.record)&&<p role="status">{L('Recorded request found in your history. See its current status below.','आपका रिकॉर्ड इतिहास में उपलब्ध है। वर्तमान स्थिति नीचे देखें।')}</p>}
 {error?<p role="alert">{L('Leave records unavailable.','अवकाश रिकॉर्ड उपलब्ध नहीं।')}</p>:<>
 <form className="dsx-card stack" action={submit}>
 <h2>{L('Request leave','अवकाश आवेदन')}</h2>
 <input type="hidden" name="key" value={randomUUID()}/>
 <label>{L('Start date (IST)','प्रारंभ तिथि (IST)')}<input required type="date" name="start" min={todayIST()}/></label>
 <label>{L('End date (IST)','अंतिम तिथि (IST)')}<input required type="date" name="end" min={todayIST()}/></label>
 <label>{L('Brief reason (10–300 characters)','संक्षिप्त कारण (10–300 अक्षर)')}<textarea required name="reason" minLength={10} maxLength={300}/></label>
 <button className="btn">{L('Submit to CEO','CEO को भेजें')}</button></form>
 <h2>{L('Latest 50 requests','नवीनतम 50 अनुरोध')}</h2>
 {!data?.length&&<p>{L('No requests recorded.','कोई आवेदन दर्ज नहीं।')}</p>}
 {(data||[]).map(r=><article className="dsx-card stack" key={r.id}><strong>{r.public_id}</strong><p>{r.payload?.startDate||'—'} — {r.payload?.endDate||'—'}</p><p>{labels[r.status]||L('Status unavailable','स्थिति उपलब्ध नहीं')}</p>
 {['pending_ceo','pending_founder','revision_required'].includes(r.status)&&<form action={withdraw} className="stack"><input type="hidden" name="id" value={r.id}/><input type="hidden" name="version" value={r.version}/><label>{L('Withdrawal reason','वापसी का कारण')}<input required name="note" minLength={3} maxLength={300}/></label><button className="btn btn-ghost">{L('Withdraw request','आवेदन वापस लें')}</button></form>}</article>)}
 </>}
 </main>;
}
