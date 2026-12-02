import { requireManagement } from '@/lib/management/guard';
import { loadEmployeeIdentity } from '@/lib/management/identity';
import { getT } from '@/lib/i18n/server';
import { DashMfaNeeded } from '@/components/dash/DashStates';
import { DashLayout } from '@/components/dash/DashLayout';
import Mfa from '@/app/(management)/management/Mfa';
import Attendance from './Attendance';
import '@/app/dash.css';
export const metadata={robots:{index:false},title:'Village office'};
export default async function Page() {
 const ctx=await requireManagement('employee','/employee');
 const {lang,L}=await getT();
 if(ctx.mfaNeeded) return <DashMfaNeeded title={L('Two-step verification required','दो-चरण सत्यापन ज़रूरी')}><Mfa lang={lang}/></DashMfaNeeded>;
 const {identity,unavailable}=await loadEmployeeIdentity(ctx.db,ctx.user.id);
 const title = L('Employee workspace', 'कर्मचारी कार्यक्षेत्र');
 const items = [{ href: '/employee', icon: 'home', label: L('Village office', 'ग्राम कार्यालय'), exact: true }];
 return <DashLayout ctx={ctx} managementRole="employee" current="employee" title={title} items={items} L={L}>
   <main className="container"><h1>{L('Village office', 'ग्राम कार्यालय')}</h1><section className="dsx-card" aria-labelledby="employee-identity-title"><h2 id="employee-identity-title">{L('My company identity','मेरी कंपनी पहचान')}</h2>{identity ? <dl><dt>{L('Permanent employee ID','स्थायी कर्मचारी आईडी')}</dt><dd className="dsx-mono">{identity.employee_id}</dd><dt>{L('Name','नाम')}</dt><dd>{identity.full_name}</dd><dt>{L('Office','कार्यालय')}</dt><dd>{identity.office_label || '—'}</dd><dt>{L('Access status','एक्सेस स्थिति')}</dt><dd>{identity.access_status}</dd></dl> : <p role="status">{unavailable ? L('Identity could not be loaded. Try again.','पहचान लोड नहीं हुई। फिर कोशिश करें।') : L('No permanent identity record is available yet. Contact your manager.','स्थायी पहचान रिकॉर्ड अभी उपलब्ध नहीं है। प्रबंधक से संपर्क करें।')}</p>}<p className="muted">{L('This is your internal identity record, not a verified digital ID card or login credential.','यह आंतरिक पहचान रिकॉर्ड है, सत्यापित डिजिटल कार्ड या लॉगिन क्रेडेंशियल नहीं।')}</p></section><Attendance lang={lang}/></main>
 </DashLayout>;
}
