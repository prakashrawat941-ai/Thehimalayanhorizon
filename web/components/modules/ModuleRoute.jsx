import { getT } from '@/lib/i18n/server';
import { requireManagement } from '@/lib/management/guard';
import { loadFinance, loadManagementEvents, loadOffices, loadPeople, loadWork } from '@/lib/dash/management-live';
import { decide } from '@/app/(management)/management/dashboard-actions';
import { MODULE_PATH, ROLE_BASE, sectionsFor } from '@/lib/modules/modules';
import { ModuleWorkspace } from './ModuleWorkspace';
import { WorkforceDirectory } from './WorkforceDirectory';
import { PayrollPlanning } from './PayrollPlanning';
import { CapitalRequests } from './CapitalRequests';
import { loadCapitalRequests, loadMarketingRequests } from '@/lib/management/capital-requests';
import { ActivitySummary } from './ActivitySummary';
import { ConnectQueries } from './ConnectQueries';
import { VillageOfficeDirectory } from './VillageOfficeDirectory';
import { loadVillageOffices } from '@/lib/management/village-offices';
import { loadActivitySummary } from '@/lib/management/activity-summary.mjs';
import { loadWorkforceDirectory } from '@/lib/management/workforce-directory';


// Read-only attendance ledger for the two authorized leadership roles.
// A missing record does not establish absence, leave, work location or payable hours.
async function AttendanceRegister({db,lang}){
  const L=(en,hi)=>lang==='hi'?hi:en;
  const now=Date.now();
  const today=new Date(now+19800000).toISOString().slice(0,10);
  const from=new Date(now+19800000-29*86400000).toISOString().slice(0,10);
  let records=[],staff=[],more=false,unavailable=false;
  try{
    const result=await db.from('management_work')
      .select('id,owner_id,office,work_day,created_at,management_events(action,happened_at)')
      .eq('kind','attendance').gte('work_day',from).lte('work_day',today)
      .order('work_day',{ascending:false}).order('created_at',{ascending:false})
      .order('id',{ascending:false}).limit(101);
    if(result.error||!Array.isArray(result.data))throw Error('Attendance unavailable');
    more=result.data.length>100;records=result.data.slice(0,100);
    const ids=[...new Set(records.map(r=>r.owner_id).filter(Boolean))];
    if(ids.length){
      const directory=await db.from('employees').select('user_id,employee_id,full_name').in('user_id',ids);
      if(directory.error||!Array.isArray(directory.data))throw Error('Directory unavailable');
      staff=directory.data;
    }
  }catch{unavailable=true;}
  const names=new Map(staff.map(e=>[e.user_id,e]));
  const time=(value)=>value&&Number.isFinite(Date.parse(value))?new Intl.DateTimeFormat(lang==='hi'?'hi-IN':'en-IN',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'}).format(new Date(value)):'—';
  const rows=records.map(r=>{
    const person=names.get(r.owner_id);
    const end=r.management_events?.find(e=>e.action==='attendance_checkout')?.happened_at;
    const delta=end?Date.parse(end)-Date.parse(r.created_at):NaN;
    const minutes=Number.isFinite(delta)&&delta>=0?Math.floor(delta/60000):null;
    return {...r,person,end,minutes};
  });
  return <section className="dsx-card stack" aria-labelledby="attendance-register-title">
    <h2 id="attendance-register-title">{L('Employee attendance register','कर्मचारी उपस्थिति रजिस्टर')}</h2>
    <p>{from} — {today} (IST)</p>
    <p className="muted">{L('Latest 100 visible recorded entries in the last 30 calendar days. No entry is not proof of absence. Office is recorded assignment, not verified location. Elapsed time is not payable work time.','पिछले 30 कैलेंडर दिनों की नवीनतम 100 उपलब्ध प्रविष्टियाँ। प्रविष्टि न होना अनुपस्थिति का प्रमाण नहीं। कार्यालय दर्ज नियुक्ति है, सत्यापित स्थान नहीं। बीता समय वेतन योग्य कार्य समय नहीं है।')}</p>
    {unavailable?<p role="alert">{L('Attendance register could not be loaded.','उपस्थिति रजिस्टर लोड नहीं हुआ।')}</p>:<>
      <p>{L('Recorded entries shown','दिखाई गई दर्ज प्रविष्टियाँ')}: {rows.length}{more?' (100+)':''} · {L('Checkout recorded','चेक-आउट दर्ज')}: {rows.filter(r=>r.end).length}</p>
      {more&&<p role="status">{L('Only the latest 100 entries are shown; this is not the complete period total.','केवल नवीनतम 100 प्रविष्टियाँ दिखाई गई हैं; यह पूरी अवधि का कुल नहीं है।')}</p>}
      {rows.length?<div className="ui-table-wrap" style={{overflowX:'auto'}}><table>
        <caption>{L('Recorded attendance','दर्ज उपस्थिति')}</caption>
        <thead><tr>{[['Employee','कर्मचारी'],['Date (IST)','तिथि (IST)'],['Assigned office','नियुक्त कार्यालय'],['Check-in','चेक-इन'],['Check-out','चेक-आउट'],['Elapsed','बीता समय'],['Record status','रिकॉर्ड स्थिति']].map(([en,hi])=><th key={en} scope="col">{L(en,hi)}</th>)}</tr></thead>
        <tbody>{rows.map(r=><tr key={r.id}>
          <th scope="row">{r.person?.full_name||L('Identity unavailable','पहचान उपलब्ध नहीं')}{r.person?.employee_id&&<small style={{display:'block'}}>{r.person.employee_id}</small>}</th>
          <td>{r.work_day}</td><td>{r.office||'—'}</td><td>{time(r.created_at)}</td><td>{time(r.end)}</td>
          <td>{r.minutes===null?'—':Math.floor(r.minutes/60)+'h '+r.minutes%60+'m'}</td>
          <td>{r.end?L('Checkout recorded','चेक-आउट दर्ज'):L('No checkout recorded','चेक-आउट दर्ज नहीं')}</td>
        </tr>)}</tbody>
      </table></div>:<p>{L('No visible attendance entries in this period.','इस अवधि में कोई उपलब्ध उपस्थिति प्रविष्टि नहीं है।')}</p>}
    </>}
  </section>;
}

// Which existing management_work view each role's live approval queue uses (lib/dash/management-live.js).
const WORK_VIEW = { founder: 'founder', ceo: 'reviews', co_founder: null };

/**
 * Server entry for one Step 02 module page. Guards with the management guard (role + aal2), then loads
 * only the read-only live data this role's sections need from EXISTING management RPCs. All other
 * sections render "Not connected yet" until Codex ships their contract (docs/DATA-CONTRACTS.md).
 * No sample data is ever used here.
 */
export async function ModuleRoute({ role, moduleKey }) {
  const path = `${ROLE_BASE[role]}/${MODULE_PATH[moduleKey]}`;
  const { db, user, mfaNeeded } = await requireManagement(role, path);
  if (mfaNeeded) return null; // the layout shows the two-step verification screen
  const { lang } = await getT();

  const sections = sectionsFor(moduleKey, role);
  const wants = new Set(sections.filter((s) => s.live).map((s) => s.live));
  const live = {};
  const jobs = [];
  if (moduleKey === 'notifications') {
    jobs.push(db.from('notifications').select('id,title,body,link,created_at,read_at')
      .eq('user_id', user.id).order('created_at', { ascending: false }).limit(50)
      .then(({ data, error }) => { live.inbox = { connected: !error, rows: data || [] }; }));
  }
  if (wants.has('work')) jobs.push(loadWork(db, role, user.id, WORK_VIEW[role]).then((r) => { live.work = { connected: !r.error, rows: r.data || [] }; }));
  if (wants.has('people')) jobs.push(loadPeople(db).then((r) => { live.people = { connected: !r.error, rows: (r.data || []).map((p) => ({ ...p, id: p.userId })) }; }));
  if (wants.has('events')) jobs.push(loadManagementEvents(db).then((r) => { live.events = { connected: !r.error, rows: r.data || [] }; }));
  if (wants.has('offices')) jobs.push(loadOffices(db).then((r) => { live.offices = { connected: !r.error, rows: r.data || [] }; }));
  if (wants.has('finance')) jobs.push(loadFinance(db).then((r) => { live.finance = { connected: !r.error, rows: r.data || null }; }));

  const meJob = db.from('management_members').select('display_name,office').eq('user_id', user.id).maybeSingle()
    .then(({ data }) => data || {}, () => ({}));
  const identityJob = moduleKey === 'profile'
    ? db.from('employees').select('employee_id,full_name,designation,office_label').eq('user_id', user.id).maybeSingle()
      .then(({ data }) => data || {}, () => ({}))
    : Promise.resolve({});
  const [member, identity] = await Promise.all([meJob, identityJob, ...jobs]);

  const me = {
    name: identity.full_name || member.display_name || user.user_metadata?.full_name || user.email || null,
    office: identity.office_label || member.office || null,
    designation: identity.designation || null,
    employeeId: identity.employee_id || null,
  };

  const queries = moduleKey==='connect' && process.env.THG_CONNECT_QUERIES==='enabled'
    ? await db.from('thg_connect_queries').select('id,sender_id,recipient_id,sender_role,recipient_role,subject,body,created_at,reply,replied_at').or('sender_id.eq.'+user.id+',recipient_id.eq.'+user.id).order('created_at',{ascending:false}).limit(100)
    : null;
  const [directory,activitySummary,officeDirectory,capitalRegister,marketingRegister] = await Promise.all([
    moduleKey==='workforce' ? loadWorkforceDirectory(db,role) : null,
    moduleKey==='workforce' && ['founder','ceo'].includes(role) ? loadActivitySummary(db,role) : null,
    moduleKey==='village' && ['founder','ceo'].includes(role) ? loadVillageOffices(db,role) : null,
    moduleKey==='capital' && ['founder','ceo'].includes(role) ? loadCapitalRequests(db,role) : null,
    moduleKey==='growth' && ['founder','co_founder'].includes(role) ? loadMarketingRequests(db,role) : null
  ]);
  return <>
    {moduleKey==='workforce' && process.env.THG_HOLIDAY_CALENDAR==='enabled' && <a className="btn btn-ghost" href="/management/holidays">{lang==='hi'?'कंपनी अवकाश कैलेंडर':'Company holiday calendar'}</a>}
    {moduleKey==='workforce' && process.env.THG_DUTY_ROSTER==='enabled' && <a className="btn btn-ghost" href="/management/schedule">{lang==='hi'?'कर्मचारी ड्यूटी रोस्टर':'Employee duty roster'}</a>}
    {directory && <WorkforceDirectory directory={directory} role={role} lang={lang}/>}
    {officeDirectory && <VillageOfficeDirectory directory={officeDirectory} role={role} lang={lang}/>}
    {activitySummary && <ActivitySummary summary={activitySummary} lang={lang}/>}
    {moduleKey==='workforce' && ['founder','ceo'].includes(role) && <AttendanceRegister db={db} lang={lang}/>}
    {queries && <ConnectQueries role={role} userId={user.id} rows={queries.data||[]} connected={!queries.error} lang={lang}/>}
    {capitalRegister && <CapitalRequests register={capitalRegister} role={role} lang={lang}/>}
    {marketingRegister && <CapitalRequests register={marketingRegister} role={role} lang={lang} kind="marketing"/>}
    {moduleKey==='capital' && ['founder','ceo'].includes(role) && process.env.THG_PAYROLL_STATEMENTS==='enabled' && <a className="btn btn-ghost" href="/management/payroll">{lang==='hi'?'निजी वेतन विवरण':'Private salary statements'}</a>}
    {moduleKey==='capital' && role==='founder' && <PayrollPlanning lang={lang}/>}
    <ModuleWorkspace role={role} moduleKey={moduleKey} lang={lang} live={live} me={me} decide={decide} />
  </>;
}
