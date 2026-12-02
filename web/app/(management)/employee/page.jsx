import Link from 'next/link';
import { DigitalIdentity } from '@/components/dash/management/DigitalIdentity';
import { requireManagement } from '@/lib/management/guard';
import { loadEmployeeIdentity } from '@/lib/management/identity';
import { getT } from '@/lib/i18n/server';
import { DashMfaNeeded } from '@/components/dash/DashStates';
import { DashLayout } from '@/components/dash/DashLayout';
import Mfa from '@/app/(management)/management/Mfa';
import Attendance from './Attendance';
import { ActivitySummary } from '@/components/modules/ActivitySummary';
import { loadActivitySummary } from '@/lib/management/activity-summary.mjs';
import { EmployeeWork } from '@/components/dash/management/EmployeeWork';
import { ConnectQueries } from '@/components/modules/ConnectQueries';
import { NotificationSection } from '@/components/modules/NotificationSection';
import '@/app/dash.css';
export const metadata={robots:{index:false},title:'Village office'};
export default async function Page() {
 const ctx=await requireManagement('employee','/employee');
 const {lang,L}=await getT();
 if(ctx.mfaNeeded) return <DashMfaNeeded title={L('Two-step verification required','दो-चरण सत्यापन ज़रूरी')}><Mfa lang={lang}/></DashMfaNeeded>;
 const {identity,unavailable}=await loadEmployeeIdentity(ctx.db,ctx.user.id);
 const [tasks,reports,notifications,activity]=await Promise.all([
 ctx.db.from('management_work').select('id,kind,subject,status,due_date,work_day').eq('assignee',ctx.user.id).in('kind',['task','email','operation']).order('created_at',{ascending:false}).limit(100),
 ctx.db.from('management_work').select('id,kind,subject,status,due_date,work_day').eq('owner_id',ctx.user.id).eq('kind','report').order('work_day',{ascending:false}).limit(31),
 ctx.db.from('notifications').select('id,title,body,link,created_at,read_at').eq('user_id',ctx.user.id).order('created_at',{ascending:false}).limit(50),
 loadActivitySummary(ctx.db,'employee',ctx.user.id)
 ]);
 const queries=process.env.THG_CONNECT_QUERIES==='enabled'&&identity?.access_status==='active'
 ? await ctx.db.from('thg_connect_queries').select('id,sender_id,recipient_id,sender_role,recipient_role,subject,body,created_at,reply,replied_at').or('sender_id.eq.'+ctx.user.id+',recipient_id.eq.'+ctx.user.id).order('created_at',{ascending:false}).limit(100)
 : null;
 const title = L('Employee workspace', 'कर्मचारी कार्यक्षेत्र');
 const items = [{ href: '/employee', icon: 'home', label: L('Village office', 'ग्राम कार्यालय'), exact: true }];
 return <DashLayout ctx={ctx} managementRole="employee" current="employee" title={title} items={items} L={L}>
   <main className="container"><h1>{L('Village office', 'ग्राम कार्यालय')}</h1><DigitalIdentity identity={identity} lang={lang}/>{!identity && <p role="status">{unavailable ? L('Identity could not be loaded. Try again.','पहचान लोड नहीं हुई। फिर कोशिश करें।') : L('No permanent identity record is available yet. Contact your manager.','स्थायी पहचान रिकॉर्ड अभी उपलब्ध नहीं है। प्रबंधक से संपर्क करें।')}</p>}<Link className="btn btn-ghost" href="/management/onboarding">{L('Open corporate onboarding','कॉर्पोरेट ऑनबोर्डिंग खोलें')}</Link><Attendance lang={lang}/>{process.env.THG_PAYROLL_STATEMENTS==='enabled'&&<Link className="btn btn-ghost" href="/management/payroll">{L('My salary statements','मेरे वेतन विवरण')}</Link>}{process.env.THG_DUTY_ROSTER==='enabled'&&<Link className="btn btn-ghost" href="/management/schedule">{L('My duty roster','मेरा ड्यूटी रोस्टर')}</Link>}{process.env.THG_HOLIDAY_CALENDAR==='enabled'&&<Link className="btn btn-ghost" href="/management/holidays">{L('Company holiday calendar','कंपनी अवकाश कैलेंडर')}</Link>}{process.env.THG_LEAVE_REQUESTS==='enabled'&&<Link className="btn btn-ghost" href="/employee/leave">{L('My leave requests','मेरे अवकाश आवेदन')}</Link>}<section className="dsx-card stack"><h2>{L('My notifications','मेरी सूचनाएँ')}</h2><NotificationSection inbox={{connected:!notifications.error,rows:notifications.data||[]}} role="employee" lang={lang}/></section><ActivitySummary summary={activity} lang={lang}/><EmployeeWork lang={lang} rows={[...(tasks.data||[]),...(reports.data||[])]} connected={!tasks.error&&!reports.error} active={identity?.access_status==='active'}/>{queries&&<ConnectQueries role="employee" userId={ctx.user.id} rows={queries.data||[]} connected={!queries.error} lang={lang}/>}</main>
 </DashLayout>;
}
