import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/account';
import { requireManagement } from '@/lib/management/guard';
import { workspaceForRole } from '@/lib/management/permissions';
import { loadEmployeeIdentity } from '@/lib/management/identity';
import { getT } from '@/lib/i18n/server';
import Mfa from '../Mfa';
import { DigitalIdentity } from '@/components/dash/management/DigitalIdentity';
import { DigitalIdApplication } from '@/components/dash/management/DigitalIdApplication';
import { ProfileForm, PasswordForm } from '@/app/(public)/account/profile/ProfileForms';
import '@/app/dash.css';

export const metadata = { title: 'Corporate onboarding', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function Onboarding() {
  const ctx = await requireUser('/management/onboarding');
  const { L, lang, t } = await getT();
  const { data: member, error } = await ctx.db.from('management_members')
    .select('role').eq('user_id', ctx.user.id).maybeSingle();
  if (error) throw new Error('Management directory unavailable');
  const path = workspaceForRole(member?.role);
  if (!path) notFound();
  if (!ctx.user.email_confirmed_at) return <main className="container"><h1>{L('Confirm your email first','पहले ईमेल सत्यापित करें')}</h1><Link href="/management/invite">{L('Return to invitation','आमंत्रण पर लौटें')}</Link></main>;
  const verified = await requireManagement(member.role, '/management/onboarding');
  if (verified.mfaNeeded) return <main className="container"><h1>{L('Corporate onboarding','कॉर्पोरेट ऑनबोर्डिंग')}</h1><p>{L('Set up or verify your authenticator before editing company profile details.','कंपनी प्रोफ़ाइल संपादित करने से पहले ऑथेंटिकेटर सत्यापित करें।')}</p><Mfa lang={lang}/></main>;
  const { identity, unavailable } = await loadEmployeeIdentity(verified.db, verified.user.id);
  let digitalIdState = null;
  // Do not expose submission before the matching database migration passes staging acceptance.
  if (process.env.THH_DIGITAL_ID_APPLICATION === 'enabled' && identity?.access_status === 'active') {
    const { data, error } = await verified.db.rpc('my_digital_id');
    if (!error && data && typeof data.status === 'string') digitalIdState = data;
  }
  const text = {
    name:t('name'), phone:t('phone'), email:t('email'), save:t('save'), saved:t('saved'), loading:t('loading'),
    phone_note:L('Use your current contact number.','अपना वर्तमान संपर्क नंबर दें।'),
    ec_title:L('Emergency contact (optional)','आपातकालीन संपर्क (वैकल्पिक)'),
    ec_note:L('This updates your existing account profile.','यह आपके मौजूदा अकाउंट प्रोफ़ाइल को अपडेट करता है।'),
    ec_name:t('name'), ec_phone:t('phone'), language:L('Language','भाषा'),
    err_name:L('Enter a name of 2–120 characters.','2–120 अक्षरों का नाम भरें।'),
    err_phone:L('Check your phone number.','फ़ोन नंबर जाँचें।'),
    err_ec_name:L('Check the contact name.','संपर्क का नाम जाँचें।'),
    err_ec_phone:L('Check the emergency phone.','आपातकालीन फ़ोन जाँचें।'),
    err_ec_same:L('Use a different emergency contact number.','दूसरा आपातकालीन नंबर दें।'),
    err_auth:L('Sign in again.','फिर लॉगिन करें।'), err_server:t('error')
  };
  const pwText = {new_password:t('new_password'), min8:L('At least 8 characters; use a strong unique password.','कम से कम 8 अक्षर; मजबूत और अलग पासवर्ड चुनें।'), change_password:L('Set or change password','पासवर्ड सेट या बदलें'), saved:t('password_updated')};
  return <main className="container stack">
    <header><p className="muted">THE HIMALAYAS GROUP</p><h1>{L('Welcome to your corporate workspace','आपके कॉर्पोरेट कार्यक्षेत्र में स्वागत है')}</h1><p>{L('Email confirmed · Two-step verification complete','ईमेल सत्यापित · दो-चरण सत्यापन पूरा')}</p></header>
    <section className="dsx-card"><h2>{L('1. Your permanent identity','1. आपकी स्थायी पहचान')}</h2>
      {identity ? <dl><dt>{L('Employee ID','कर्मचारी आईडी')}</dt><dd className="dsx-mono">{identity.employee_id}</dd><dt>{L('Office','कार्यालय')}</dt><dd>{identity.office_label || '—'}</dd></dl> : <p role="status">{unavailable ? L('Identity could not be loaded. Refresh to retry.','पहचान लोड नहीं हुई। फिर प्रयास करें।') : L('Identity is not yet available. Contact the Founder.','पहचान अभी उपलब्ध नहीं है। संस्थापक से संपर्क करें।')}</p>}
      <p className="muted">{L('This is the existing internal ID, not an approved digital card.','यह मौजूदा आंतरिक आईडी है, अनुमोदित डिजिटल कार्ड नहीं।')}</p>
    </section>
    <section className="dsx-card"><h2>{L('2. Password setup','2. पासवर्ड सेटअप')}</h2><p>{L('Set a password if you need password sign-in, or keep your existing one. Employee ID sign-in may be disabled.','ज़रूरत हो तो पासवर्ड सेट करें या मौजूदा रखें। कर्मचारी आईडी लॉगिन बंद हो सकता है।')}</p><PasswordForm text={pwText}/></section>
    <section className="dsx-card"><h2>{L('3. Personal profile','3. व्यक्तिगत प्रोफ़ाइल')}</h2>
      {verified.profile ? <ProfileForm profile={verified.profile} email={verified.user.email || ''} text={text}/> : <p role="status">{L('Profile unavailable. Refresh or contact support.','प्रोफ़ाइल उपलब्ध नहीं है। फिर कोशिश करें या सहायता लें।')}</p>}
    </section>
    <DigitalIdentity identity={identity} lang={lang}/>
    <DigitalIdApplication state={digitalIdState} lang={lang} role={member.role}/>
    {digitalIdState?.status==='issued' && <Link className="btn btn-ghost" href="/management/digital-id">{L('Open my Digital ID wallet','मेरी डिजिटल आईडी खोलें')}</Link>}
    {!identity && <section className="dsx-card"><h2>{L('Digital ID card','डिजिटल आईडी कार्ड')}</h2><p>{L('No identity record available. No card has been issued.','पहचान रिकॉर्ड उपलब्ध नहीं है। कार्ड जारी नहीं हुआ है।')}</p></section>}
    <p className="muted">{L('This guided setup does not enforce completion. Save each form before continuing.','यह मार्गदर्शित सेटअप पूरा करना अनिवार्य नहीं करता। आगे बढ़ने से पहले हर फ़ॉर्म सेव करें।')}</p>
    <Link className="btn" href={path}>{L('Open my dashboard','मेरा डैशबोर्ड खोलें')}</Link>
  </main>;
}
