import Link from 'next/link';
import {notFound,redirect} from 'next/navigation';
import {requireUser} from '@/lib/account';
import {requireManagement} from '@/lib/management/guard';
import {workspaceForRole} from '@/lib/management/permissions';
import {getT} from '@/lib/i18n/server';
import Mfa from '../Mfa';

export const dynamic='force-dynamic';
export const metadata={title:'Employee duty roster',robots:{index:false,follow:false}};
const path='/management/schedule';
const enabled=()=>process.env.THG_DUTY_ROSTER==='enabled';
const day=(offset=0)=>new Date(Date.now()+19800000+offset*86400000).toISOString().slice(0,10);
const uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const time=/^(?:[01]\d|2[0-3]):[0-5]\d$/;
const clean=(f,k)=>typeof f.get(k)==='string'?f.get(k).trim():'';
function validDate(v){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;
 const t=Date.parse(v+'T00:00:00Z');
 return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===v&&v>=day()&&v<=day(90);
}
async function assign(form){
 'use server';
 if(!enabled())redirect(path+'?result=unavailable');
 const {db,mfaNeeded}=await requireManagement('ceo',path);
 if(mfaNeeded)redirect(path);
 const employee=clean(form,'employee'),office=clean(form,'office'),date=clean(form,'date'),kind=clean(form,'kind');
 const start=clean(form,'start'),end=clean(form,'end');
 if(!uuid.test(employee)||!uuid.test(office)||!validDate(date)||!['shift','weekly_off'].includes(kind)
 ||(kind==='shift'&&(!time.test(start)||!time.test(end)||end<=start)))redirect(path+'?result=invalid');
 const record={employee_id:employee,office_id:office,duty_date:date,duty_kind:kind,starts_at:kind==='shift'?start:null,ends_at:kind==='shift'?end:null};
 const {data,error}=await db.from('employee_duty_roster').insert(record).select('id').maybeSingle();
 redirect(path+'?result='+(!error&&data?.id?'saved':error?.code==='23505'?'duplicate':'unconfirmed'));
}
export default async function SchedulePage({searchParams}){
 const ctx=await requireUser(path);
 const {data:member,error:memberError}=await ctx.db.from('management_members').select('role').eq('user_id',ctx.user.id).maybeSingle();
 const back=workspaceForRole(member?.role);
 if(memberError||!back)notFound();
 const {db,mfaNeeded}=await requireManagement(member.role,path);
 const {L,lang}=await getT();
 if(mfaNeeded)return <Mfa lang={lang}/>;
 if(!enabled())return <main className="container stack"><Link href={back}>{L('Back to workspace','कार्यक्षेत्र पर लौटें')}</Link><p>{L('Duty roster is not enabled yet.','ड्यूटी रोस्टर अभी चालू नहीं है।')}</p></main>;
 const result=(await searchParams)?.result;
 const messages={saved:L('Duty record saved.','ड्यूटी दर्ज हुई।'),duplicate:L('A duty record already exists for this employee and date.','इस कर्मचारी और तिथि की ड्यूटी पहले दर्ज है।'),invalid:L('Check dates and shift timing.','तिथि और शिफ्ट समय जाँचें।'),unconfirmed:L('Assignment not confirmed. Check the roster and office assignment before retrying.','ड्यूटी की पुष्टि नहीं हुई। फिर प्रयास से पहले रोस्टर और कार्यालय नियुक्ति जाँचें।'),unavailable:L('Roster unavailable.','रोस्टर उपलब्ध नहीं।')};
 const [roster,offices,employees]=await Promise.all([
  db.from('employee_duty_roster').select('id,employee_id,office_id,duty_date,duty_kind,starts_at,ends_at').gte('duty_date',day(-7)).lte('duty_date',day(90)).order('duty_date').order('id').limit(201),
  db.from('offices').select('id,name,status').order('name').limit(1000),
  member.role==='ceo'||member.role==='founder'?db.from('employees').select('id,employee_id,full_name,role,access_status,employment_status').eq('role','employee').order('employee_id').limit(1000):Promise.resolve({data:[],error:null})
 ]);
 const people=new Map((employees.data||[]).map(e=>[e.id,e]));
 const officeNames=new Map((offices.data||[]).map(o=>[o.id,o.name]));
 const eligible=(employees.data||[]).filter(e=>e.access_status==='active'&&e.employment_status==='active');
 return <main className="container stack"><Link href={back}>{L('Back to workspace','कार्यक्षेत्र पर लौटें')}</Link>
 <h1>{L('Employee duty roster','कर्मचारी ड्यूटी रोस्टर')}</h1>
 <p>{L('Dated same-day shifts and explicit weekly off entries (IST). No schedule is inferred for unassigned days. This is not proof of attendance or payable hours.','तिथि-आधारित उसी दिन की शिफ्ट और साप्ताहिक अवकाश (IST)। बिना नियुक्ति वाले दिन की ड्यूटी अनुमानित नहीं है। यह उपस्थिति या वेतन योग्य समय का प्रमाण नहीं है।')}</p>
 {typeof result==='string'&&Object.hasOwn(messages,result)&&<p role="status">{messages[result]}</p>}
 {member.role==='ceo'&&!employees.error&&!offices.error&&<form action={assign} className="dsx-card stack">
 <h2>{L('Assign duty or weekly off','ड्यूटी या साप्ताहिक अवकाश दर्ज करें')}</h2>
 <label>{L('Employee','कर्मचारी')}<select required name="employee" defaultValue=""><option value="" disabled>{L('Select employee','कर्मचारी चुनें')}</option>{eligible.map(e=><option key={e.id} value={e.id}>{e.full_name} · {e.employee_id}</option>)}</select></label>
 <label>{L('Assigned office','नियुक्त कार्यालय')}<select required name="office" defaultValue=""><option value="" disabled>{L('Select office','कार्यालय चुनें')}</option>{(offices.data||[]).filter(o=>o.status==='active').map(o=><option key={o.id} value={o.id}>{o.name}</option>)}</select></label>
 <label>{L('Duty date','ड्यूटी तिथि')}<input required type="date" name="date" min={day()} max={day(90)}/></label>
 <label>{L('Duty type','ड्यूटी प्रकार')}<select name="kind"><option value="shift">{L('Shift','शिफ्ट')}</option><option value="weekly_off">{L('Weekly off','साप्ताहिक अवकाश')}</option></select></label>
 <p className="muted">{L('For a shift enter both times; weekly off ignores the time fields.','शिफ्ट के लिए दोनों समय भरें; साप्ताहिक अवकाश में समय लागू नहीं है।')}</p>
 <label>{L('Shift start (IST)','शिफ्ट प्रारंभ (IST)')}<input type="time" name="start"/></label>
 <label>{L('Shift end (IST)','शिफ्ट समाप्ति (IST)')}<input type="time" name="end"/></label>
 <button className="btn" disabled={!eligible.length||!(offices.data||[]).some(o=>o.status==='active')}>{L('Assign duty','ड्यूटी दर्ज करें')}</button>
 <p>{L('Published entries cannot currently be edited or cancelled. Verify before saving.','दर्ज प्रविष्टि अभी बदली या रद्द नहीं की जा सकती। सहेजने से पहले जाँचें।')}</p>
 </form>}
 <h2>{L('Recorded roster','दर्ज रोस्टर')} · {day(-7)} — {day(90)}</h2>
 {roster.error||offices.error||employees.error?<p role="alert">{L('Roster unavailable.','रोस्टर उपलब्ध नहीं।')}</p>:<>
 {(roster.data||[]).length>200&&<p>{L('Showing first 200 visible entries only.','केवल पहली 200 उपलब्ध प्रविष्टियाँ।')}</p>}
 {!roster.data?.length?<p>{L('No visible assignments in this period.','इस अवधि में कोई उपलब्ध नियुक्ति नहीं।')}</p>:(roster.data||[]).slice(0,200).map(r=><article className="dsx-card stack" key={r.id}>
 <strong>{r.duty_date} · {r.duty_kind==='weekly_off'?L('Weekly off','साप्ताहिक अवकाश'):L('Shift','शिफ्ट')}</strong>
 {['founder','ceo'].includes(member.role)&&<p>{people.get(r.employee_id)?.full_name||L('Identity unavailable','पहचान उपलब्ध नहीं')} · {people.get(r.employee_id)?.employee_id||'—'}</p>}
 <p>{officeNames.get(r.office_id)||L('Office unavailable','कार्यालय उपलब्ध नहीं')}</p>
 {r.duty_kind==='shift'&&<p>{r.starts_at?.slice(0,5)} – {r.ends_at?.slice(0,5)} IST</p>}</article>)}
 </>}
 </main>;
}
