import { getT } from '@/lib/i18n/server';
import { requireManagement } from '@/lib/management/guard';
import { loadEmployeeCodes, attachEmployeeCodes } from '@/lib/management/identity';
import { loadPeople } from '@/lib/dash/management-live';
import { setMember } from '@/app/(management)/management/dashboard-actions';
import { DashError } from '@/components/dash/DashStates';
import { DigitalIdVerifier } from '@/components/dash/management/DigitalIdVerifier';
import { AccessManagement } from '@/components/dash/management';
import { RoleOverview } from '@/components/dash/management/RoleOverview';

// Admin rows are read-only; changes to team members go through the audited Founder RPC.
export default async function FounderAccess() {
  const { db, user, mfaNeeded } = await requireManagement('founder','/founder/access');
  if (mfaNeeded) return null;
  const { L, lang } = await getT();
  const [admins, identity] = await Promise.all([loadPeople(db), loadEmployeeCodes(db)]);
  if (admins.error) return <DashError title={L('Couldn’t load this', 'यह लोड नहीं हुआ')} text={L('Check your connection and try again. Nothing was changed.', 'कनेक्शन जाँचकर फिर कोशिश करें। कुछ नहीं बदला गया।')} retry={L('Try again', 'फिर कोशिश करें')} />;
  return (
    <>
      <RoleOverview members={admins.data||[]} lang={lang}/>
      <AccessManagement lang={lang} members={attachEmployeeCodes(admins.data, identity.codes)} identityUnavailable={identity.unavailable} currentUserId={user.id} setMember={setMember} emailAvailable={Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY)} />
      {process.env.THH_DIGITAL_ID_APPLICATION==='enabled' && <DigitalIdVerifier lang={lang}/>}
    </>
  );
}
