import Link from 'next/link';
import {notFound,redirect} from 'next/navigation';
import {randomUUID} from 'node:crypto';
import {requireUser} from '@/lib/account';
import {requireManagement} from '@/lib/management/guard';
import {workspaceForRole} from '@/lib/management/permissions';
import {getT} from '@/lib/i18n/server';
import Mfa from '../Mfa';

export const dynamic='force-dynamic';
export const metadata={title:'Company holiday calendar',robots:{index:false,follow:false}};
const path='/management/holidays';
const enabled=()=>process.env.THG_HOLIDAY_CALENDAR==='enabled';
const today=()=>new Date(Date.now()+19800000).toISOString().slice(0,10);
const uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const clean=(f,k)=>typeof f.get(k)==='string'?f.get(k).trim():'';
function validDate(v){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;
 const d=Date.parse(v+'T00:00:00Z');
 return Number.isFinite(d)&&new Date(d).toISOString().slice(0,10)===v&&v>=today();
}
async function propose(form){
 'use server';
 if(!enabled())redirect(path+'?result=unavailable');
 const {db,mfaNeeded}=await requireManagement('ceo',path);
 if(mfaNeeded)redirect(path);
 const date=clean(form,'date'),name=clean(form,'name'),office=clean(form,'office'),key=clean(form,'key');
 if(!validDate(date)||name.length<3||name.length>120||(office&&!uuid.test(office))||!uuid.test(key))redirect(path+'?result=invalid');
 if(office){
   const {data,error}=await db.from('offices').select('id').eq('id',office).eq('status','active').maybeSingle();
   if(error||!data)redirect(path+'?result=invalid');
 }
 const {data,error}=await db.rpc('approval_submit',{p_category:'holiday',p_title:'Holiday: '+name+' — '+date,p_reason:'Proposed company calendar entry for independent Founder review.',p_risk:'low',p_resource_type:'holiday',p_payload:{date,name,officeId:office||null},p_changes:[],p_idempotency_key:key});
 redirect(path+'?result='+(!error&&data?.uuid&&data.category==='holiday'?'submitted':'unconfirmed'));
}
export default async function HolidayPage({searchParams}){
 const ctx=await requireUser(path);
 const {data:member,error:memberError}=await ctx.db.from('management_members').select('role').eq('user_id',ctx.user.id).maybeSingle();
 const back=workspaceForRole(member?.role);
 if(memberError||!back)notFound();
 const {db,mfaNeeded}=await requireManagement(member.role,path);
 const {L,lang}=await getT();
 if(mfaNeeded)return <Mfa lang={lang}/>;
 if(!enabled())return <main className="container stack"><Link href={back}>{L('Back to workspace','कार्यक्षेत्र पर लौटें')}</Link><p>{L('Company holiday calendar is not enabled yet.','कंपनी अवकाश कैलेंडर अभी चालू नहीं है।')}</p></main>;
 const result=(await searchParams)?.result;
 const messages={submitted:L('Proposal recorded; Founder approval and apply are required.','प्रस्ताव दर्ज है; संस्थापक अनुमोदन और लागू करना आवश्यक है।'),invalid:L('Check holiday details.','अवकाश विवरण जाँचें।'),unconfirmed:L('Submission not confirmed. Check Approval Center before retrying.','प्रस्ताव की पुष्टि नहीं हुई। फिर प्रयास से पहले अनुमोदन केंद्र देखें।'),unavailable:L('Calendar unavailable.','कैलेंडर उपलब्ध नहीं।')};
 const year=Number(today().slice(0,4));
 const [holidays,offices]=await Promise.all([
   db.from('company_holidays').select('id,holiday_date,name,office_id').gte('holiday_date',year+'-01-01').lte('holiday_date',(year+1)+'-12-31').order('holiday_date').order('id').limit(201),
   db.from('offices').select('id,name,status').order('name').limit(1000)
 ]);
 const names=new Map((offices.data||[]).map(o=>[o.id,o.name]));
 return <main className="container stack">
 <Link href={back}>{L('Back to workspace','कार्यक्षेत्र पर लौटें')}</Link><h1>{L('Company holiday calendar','कंपनी अवकाश कैलेंडर')}</h1>
 <p>{L('Published company holidays only. This does not determine statutory entitlements, paid leave or payroll deductions.','केवल प्रकाशित कंपनी अवकाश। यह वैधानिक अधिकार, सवेतन अवकाश या वेतन कटौती तय नहीं करता।')}</p>
 {typeof result==='string'&&Object.hasOwn(messages,result)&&<p role="status">{messages[result]}</p>}
 {member.role==='ceo'&&!offices.error&&<form action={propose} className="dsx-card stack">
 <h2>{L('Propose holiday for Founder approval','संस्थापक अनुमोदन हेतु अवकाश प्रस्ताव')}</h2>
 <input type="hidden" name="key" value={randomUUID()}/>
 <label>{L('Date (IST)','तिथि (IST)')}<input required name="date" type="date" min={today()}/></label>
 <label>{L('Holiday name','अवकाश नाम')}<input required name="name" minLength={3} maxLength={120}/></label>
 <label>{L('Office scope','कार्यालय क्षेत्र')}<select name="office"><option value="">{L('All company offices','सभी कंपनी कार्यालय')}</option>{(offices.data||[]).filter(o=>o.status==='active').map(o=><option key={o.id} value={o.id}>{o.name}</option>)}</select></label>
 <button className="btn">{L('Send to Founder','संस्थापक को भेजें')}</button></form>}
 {['founder','ceo'].includes(member.role)&&<Link href={back+'/approval-center'}>{L('Open Approval Center','अनुमोदन केंद्र खोलें')}</Link>}
 <h2>{year} — {year+1}</h2>
 {holidays.error||offices.error?<p role="alert">{L('Calendar could not be loaded.','कैलेंडर लोड नहीं हुआ।')}</p>:<>
 {(holidays.data||[]).length>200&&<p role="status">{L('Only the first 200 visible entries are shown.','केवल पहली 200 उपलब्ध प्रविष्टियाँ दिखाई गई हैं।')}</p>}
 {!holidays.data?.length?<p>{L('No published holidays in this period.','इस अवधि में कोई प्रकाशित अवकाश नहीं है।')}</p>:(holidays.data||[]).slice(0,200).map(h=><article key={h.id} className="dsx-card stack"><time dateTime={h.holiday_date}>{h.holiday_date}</time><strong>{h.name}</strong><p>{h.office_id?(names.get(h.office_id)||L('Assigned office','नियुक्त कार्यालय')):L('All offices','सभी कार्यालय')}</p></article>)}
 </>}
 </main>;
}
