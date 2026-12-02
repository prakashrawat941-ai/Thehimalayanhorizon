import Link from 'next/link';
import {notFound,redirect} from 'next/navigation';
import {randomUUID} from 'node:crypto';
import {requireUser} from '@/lib/account';
import {requireManagement} from '@/lib/management/guard';
import {workspaceForRole} from '@/lib/management/permissions';
import {getT} from '@/lib/i18n/server';
import {parseRupees,previewPayroll} from '@/lib/management/payroll-preview.mjs';
import Mfa from '../Mfa';
export const dynamic='force-dynamic';
export const metadata={title:'Private salary statements',robots:{index:false,follow:false}};
const path='/management/payroll';
const enabled=()=>process.env.THG_PAYROLL_STATEMENTS==='enabled';
const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const monthNow=()=>new Date(Date.now()+19800000).toISOString().slice(0,7);
const clean=(f,k)=>typeof f.get(k)==='string'?f.get(k).trim():'';
const money=n=>Number.isSafeInteger(n)?new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(n/100):'—';
async function propose(form){
 'use server';
 if(!enabled())redirect(path+'?result=unavailable');
 const {db,mfaNeeded}=await requireManagement('ceo',path);
 if(mfaNeeded)redirect(path);
 const employee=clean(form,'employee'),month=clean(form,'month'),key=clean(form,'key');
 const values=Object.fromEntries(['basic','allowances','incentives','deductions'].map(k=>[k,clean(form,k)]));
 if(!uuid.test(employee)||!uuid.test(key)||!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)||month>monthNow()||parseRupees(values.basic)<=0||!previewPayroll(values).ok)redirect(path+'?result=invalid');
 const {data:target,error:lookup}=await db.from('employees').select('id,user_id').eq('id',employee).eq('role','employee').eq('access_status','active').in('employment_status',['active','on_leave']).maybeSingle();
 if(lookup||!target?.user_id)redirect(path+'?result=invalid');
 const payload={month:month+'-01',subjectUser:target.user_id,...Object.fromEntries(Object.entries(values).map(([k,v])=>[k+'Paise',parseRupees(v)]))};
 const {data,error}=await db.rpc('approval_submit',{p_category:'payroll_statement',p_title:'Monthly salary statement proposal',p_reason:'Manual salary statement proposal; no payment instruction.',p_risk:'medium',p_resource_type:'employee',p_resource_id:employee,p_payload:payload,p_changes:[],p_idempotency_key:key});
 redirect(path+'?result='+(!error&&data?.uuid&&data.category==='payroll_statement'?'submitted':'unconfirmed'));
}
export default async function PayrollPage({searchParams}){
 const ctx=await requireUser(path);
 const {data:member,error}=await ctx.db.from('management_members').select('role').eq('user_id',ctx.user.id).maybeSingle();
 if(error||!['founder','ceo','employee'].includes(member?.role))notFound();
 const back=workspaceForRole(member.role);
 const {db,mfaNeeded}=await requireManagement(member.role,path);
 const {L,lang}=await getT();
 if(mfaNeeded)return <Mfa lang={lang}/>;
 if(!enabled())return <main className="container stack"><Link href={back}>{L('Back','वापस')}</Link><p>{L('Salary statements are not enabled.','वेतन विवरण अभी चालू नहीं है।')}</p></main>;
 const leadership=member.role!=='employee';
 const [statements,employees,proposals]=await Promise.all([
  db.from('employee_salary_statements').select('id,employee_id,salary_month,basic_paise,allowances_paise,incentives_paise,deductions_paise,gross_paise,net_paise').order('salary_month',{ascending:false}).order('id').limit(101),
  leadership?db.from('employees').select('id,employee_id,full_name,access_status,employment_status').eq('role','employee').order('employee_id').limit(1000):Promise.resolve({data:[],error:null}),
  leadership?db.from('approval_requests').select('public_id,resource_id,status,payload').eq('category','payroll_statement').order('submitted_at',{ascending:false}).order('id').limit(101):Promise.resolve({data:[],error:null})
 ]);
 const names=new Map((employees.data||[]).map(e=>[e.id,e.full_name+' · '+e.employee_id]));
 const result=(await searchParams)?.result;
 const messages={submitted:L('Proposal recorded. Independent Founder approval and apply required.','प्रस्ताव दर्ज है। संस्थापक अनुमोदन और लागू करना आवश्यक है।'),invalid:L('Check employee, month and amounts.','कर्मचारी, महीना और राशि जाँचें।'),unconfirmed:L('Outcome not confirmed. Inspect proposals before retrying.','परिणाम की पुष्टि नहीं हुई। फिर प्रयास से पहले प्रस्ताव देखें।'),unavailable:L('Service unavailable.','सेवा उपलब्ध नहीं।')};
 return <main className="container stack"><Link href={back}>{L('Back to workspace','कार्यक्षेत्र पर लौटें')}</Link>
 <h1>{L('Private salary statement register','निजी वेतन विवरण रजिस्टर')}</h1>
 <p>{L('Manual statement only. Not proof of payment or a statutory payslip. No automated attendance, tax, benefit or leave deductions.','केवल मैनुअल विवरण। भुगतान या वैधानिक वेतन पर्ची का प्रमाण नहीं। स्वतः उपस्थिति, कर, लाभ या अवकाश कटौती नहीं।')}</p>
 {typeof result==='string'&&Object.hasOwn(messages,result)&&<p role="status">{messages[result]}</p>}
 {member.role==='ceo'&&!employees.error&&<form action={propose} className="dsx-card stack"><h2>{L('Propose monthly salary','मासिक वेतन प्रस्ताव')}</h2><input type="hidden" name="key" value={randomUUID()}/>
 <label>{L('Employee','कर्मचारी')}<select name="employee" required defaultValue=""><option value="" disabled>{L('Choose employee','कर्मचारी चुनें')}</option>{(employees.data||[]).filter(e=>e.access_status==='active'&&['active','on_leave'].includes(e.employment_status)).map(e=><option key={e.id} value={e.id}>{names.get(e.id)}</option>)}</select></label>
 <label>{L('Salary month','वेतन महीना')}<input type="month" name="month" required max={monthNow()} defaultValue={monthNow()}/></label>
 {['basic','allowances','incentives','deductions'].map((k,i)=><label key={k}>{[L('Basic','मूल वेतन'),L('Manual allowances','मैनुअल भत्ते'),L('Manual incentives','मैनुअल प्रोत्साहन'),L('Manual deductions','मैनुअल कटौती')][i]} (₹)<input name={k} required inputMode="decimal" maxLength={12} defaultValue={i?'0':''}/></label>)}
 <button className="btn">{L('Send to Founder','संस्थापक को भेजें')}</button></form>}
 {leadership&&<><Link href={back+'/approval-center'}>{L('Open Central Approval Center','केंद्रीय अनुमोदन केंद्र खोलें')}</Link><h2>{L('Salary proposals — confidential','वेतन प्रस्ताव — गोपनीय')}</h2>
 {proposals.error||employees.error?<p role="alert">{L('Proposals unavailable.','प्रस्ताव उपलब्ध नहीं।')}</p>:<>{(proposals.data||[]).length>100&&<p>{L('Latest 100 only','केवल नवीनतम 100')}</p>}{(proposals.data||[]).slice(0,100).map(r=><article className="dsx-card stack" key={r.public_id}><strong>{r.public_id} · {names.get(r.resource_id)||'—'}</strong><p>{r.payload?.month} · {r.status}</p><p>{L('Basic','मूल')}: {money(r.payload?.basicPaise)} · {L('Allowances','भत्ते')}: {money(r.payload?.allowancesPaise)} · {L('Incentives','प्रोत्साहन')}: {money(r.payload?.incentivesPaise)} · {L('Deductions','कटौती')}: {money(r.payload?.deductionsPaise)}</p></article>)}</>}</>}
 <h2>{L('Published statements','प्रकाशित विवरण')}</h2>
 {statements.error||employees.error?<p role="alert">{L('Statements unavailable.','विवरण उपलब्ध नहीं।')}</p>:<>
 {(statements.data||[]).length>100&&<p>{L('Latest 100 only','केवल नवीनतम 100')}</p>}
 {!statements.data?.length?<p>{L('No visible statements.','कोई उपलब्ध विवरण नहीं।')}</p>:(statements.data||[]).slice(0,100).map(s=><article key={s.id} className="dsx-card stack"><strong>{s.salary_month.slice(0,7)} {leadership?names.get(s.employee_id)||'—':''}</strong><dl>{[['basic_paise',L('Basic','मूल')],['allowances_paise',L('Allowances','भत्ते')],['incentives_paise',L('Incentives','प्रोत्साहन')],['gross_paise',L('Gross','सकल')],['deductions_paise',L('Deductions','कटौती')],['net_paise',L('Net statement amount','शुद्ध विवरण राशि')]].map(([k,label])=><div key={k}><dt>{label}</dt><dd>{money(s[k])}</dd></div>)}</dl><p>{L('Payment not confirmed','भुगतान की पुष्टि नहीं')}</p></article>)}</>}
 </main>;
}
