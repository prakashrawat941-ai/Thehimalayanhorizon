'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { browserDb } from '@/lib/supabase/client';
import { workspaceForRole } from '@/lib/management/permissions';
import { Icon } from '@/components/Icon';
import { tr } from './ui';

const TEMPLATES = [
  { role: 'co_founder', title: ['Co-Founder & Business Head','सह-संस्थापक और व्यवसाय प्रमुख'], icon: 'globe' },
  { role: 'ceo', title: ['Chief Executive Officer','मुख्य कार्यकारी अधिकारी'], icon: 'route' },
  { role: 'employee', title: ['Employee workspace','कर्मचारी कार्यक्षेत्र'], icon: 'people' },
];

export function DashboardCreator({ lang, action, emailAvailable = false, onCancel }) {
  const L = tr(lang);
  const router = useRouter();
  const [role, setRole] = useState('employee');
  const [delivery, setDelivery] = useState(emailAvailable ? 'email' : 'manual');
  const [busy, start] = useTransition();
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [copyStatus, setCopyStatus] = useState('');
  const [inviteUrl, setInviteUrl] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [claimCode, setClaimCode] = useState('');
  const [claimError, setClaimError] = useState('');
  function issueClaim() {
    if (busy || claimCode || !result?.invitationPending || result.delivery !== 'manual' || !recipientEmail) return;
    setClaimError('');
    start(async () => {
      try {
        const { data, error } = await browserDb().rpc('management_issue_claim_code', { p_email: recipientEmail });
        if (error || typeof data !== 'string' || !/^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(data)) {
          setClaimError(L('Code could not be issued. Confirm Founder MFA and the pending invitation.','कोड जारी नहीं हुआ। संस्थापक का MFA और लंबित आमंत्रण जाँचें।'));
          return;
        }
        setClaimCode(data);
      } catch {
        setClaimError(L('Code issuance could not be confirmed. Review the invitation before retrying.','कोड जारी होने की पुष्टि नहीं हुई। फिर कोशिश से पहले आमंत्रण जाँचें।'));
      }
    });
  }
  function submit(e) {
    e.preventDefault();
    if (busy || result) return;
    const data = new FormData(e.currentTarget);
    data.set('role',role);
    data.set('delivery',delivery);
    setError('');
    start(async () => {
      try {
        const res = await action(data);
        if (!res?.ok) { setError(res?.message || L('Could not save access.','एक्सेस सेव नहीं हुआ।')); return; }
        setInviteUrl(new URL('/management/invite', window.location.origin).toString());
        setRecipientEmail(String(data.get('email') || '').trim().toLowerCase());
        setResult(res);
        router.refresh();
      } catch { setError(L('Could not confirm the result. Review the directory before retrying.','परिणाम की पुष्टि नहीं हुई। फिर कोशिश से पहले सूची देखें।')); }
    });
  }
  return <section className="dsx-card thg-creator" aria-labelledby="thg-creator-title">
    <div className="ds-head"><div className="grow"><h2 id="thg-creator-title">{L('Dynamic Dashboard Creator','डैशबोर्ड क्रिएटर')}</h2><p className="muted">{L('Provision access to an existing secure role workspace. No duplicate application is generated.','मौजूदा सुरक्षित कार्यक्षेत्र का एक्सेस दें। नया डुप्लिकेट ऐप नहीं बनेगा।')}</p></div><button type="button" className="btn btn-ghost btn-sm" onClick={onCancel} disabled={busy}>{L('Close','बंद करें')}</button></div>
    {result ? <div role="status">
      <h3>{result.invitationPending ? L('Invitation recorded','आमंत्रण दर्ज हुआ') : L('Access recorded','एक्सेस दर्ज हुआ')}</h3>
      <p>{result.invitationPending ? L('The recipient must sign in with the invited, verified email, accept the invitation and complete MFA.','प्राप्तकर्ता सत्यापित ईमेल से साइन इन करके आमंत्रण स्वीकार करे और MFA पूरा करे।') : L('The assigned workspace requires the account to sign in and complete MFA.','निर्धारित कार्यक्षेत्र के लिए साइन इन और MFA आवश्यक है।')}</p>
      {result.invitationPending && result.delivery === 'manual' ? <><label className="dsx-fld">{L('Invitation page (share privately)','आमंत्रण पेज (निजी रूप से साझा करें)')}<input value={inviteUrl} readOnly/></label><button type="button" className="btn btn-ghost" onClick={async()=>{try{await navigator.clipboard.writeText(inviteUrl);setCopyStatus(L('Copied','कॉपी हुआ'));}catch{setCopyStatus(L('Select and copy the link manually.','लिंक चुनकर कॉपी करें।'));}}}>{L('Copy invitation link','आमंत्रण लिंक कॉपी करें')}</button><p aria-live="polite">{copyStatus}</p><p className="muted">{L('No email was sent. This is a general sign-in page, not a bearer credential.','ईमेल नहीं भेजा गया। यह सामान्य साइन-इन पेज है, कोई गुप्त टोकन नहीं।')}</p></> : null}
      {result.invitationPending && result.delivery === 'manual' ? <section className="stack">
        <h3>{L('Optional one-time claim code','वैकल्पिक एक बार इस्तेमाल होने वाला क्लेम कोड')}</h3>
        <p>{L('Issue before sharing the invitation. This replaces any earlier code. Share privately with the intended recipient only. The code expires in 72 hours if not verified.','आमंत्रण साझा करने से पहले जारी करें। यह पुराना कोड बदल देता है। केवल संबंधित व्यक्ति से निजी रूप से साझा करें। बिना सत्यापन 72 घंटे में कोड समाप्त होगा।')}</p>
        {claimCode ? <><label className="dsx-fld">{L('Claim code — save securely now','क्लेम कोड — अभी सुरक्षित रखें')}<input readOnly value={claimCode} autoComplete="off" /></label><p>{L('This code is not retrievable after closing.','बंद करने के बाद यह कोड वापस नहीं दिखेगा।')}</p></> : <button type="button" className="btn btn-ghost" disabled={busy} onClick={issueClaim}>{L('Issue claim code','क्लेम कोड जारी करें')}</button>}
        {claimError ? <p role="alert">{claimError}</p> : null}
      </section> : null}
      <p>{L('Assigned route','निर्धारित रूट')}: <code>{workspaceForRole(role)}</code></p>
      <button type="button" className="btn" disabled={busy} onClick={()=>{setResult(null);setCopyStatus('');setError('');setRecipientEmail('');setClaimCode('');setClaimError('');}}>{L('Create another','एक और बनाएं')}</button>
    </div> : <form className="stack" onSubmit={submit}>
      <fieldset disabled={busy} className="thg-creator-fieldset"><legend>{L('Select dashboard template','डैशबोर्ड टेम्पलेट चुनें')}</legend>
      <div className="thg-founder-grid">{TEMPLATES.map(t=><label key={t.role} className="thg-creator-option"><input type="radio" name="template" value={t.role} checked={role===t.role} onChange={()=>setRole(t.role)}/><Icon name={t.icon} size={20}/><span>{L(...t.title)}<small>{workspaceForRole(t.role)}</small></span></label>)}</div></fieldset>
      <div className="dsx-info">{L('The current backend uses fixed role permissions. Custom designations, new reporting rules, permanent IDs and extra role templates are not provisioned by this tool.','वर्तमान बैकएंड निश्चित भूमिका अनुमतियां इस्तेमाल करता है। कस्टम पद, नई रिपोर्टिंग, स्थायी आईडी और अतिरिक्त टेम्पलेट इस टूल से नहीं बनते।')}</div>
      <label className="dsx-fld">{L('Recipient email','प्राप्तकर्ता ईमेल')}<input name="email" type="email" required maxLength={254} autoComplete="off" disabled={busy}/></label>
      <label className="dsx-fld">{L('Office','कार्यालय')}<input name="office" required maxLength={120} disabled={busy}/></label>
      <label className="dsx-fld">{L('Reason (audit log)','कारण (ऑडिट लॉग)')}<textarea name="note" required maxLength={500} rows={3} disabled={busy}/></label>
      <label className="dsx-fld">{L('Invitation delivery','आमंत्रण भेजने का तरीका')}<select value={delivery} onChange={e=>setDelivery(e.target.value)} disabled={busy}><option value="manual">{L('Manual sharing (no email sent)','निजी शेयरिंग (ईमेल नहीं भेजा जाएगा)')}</option><option value="email" disabled={!emailAvailable}>{L('Automatic email','स्वचालित ईमेल')}{!emailAvailable?' — '+L('not configured','कॉन्फ़िगर नहीं'):''}</option></select></label>
      <p className="muted">{L('Existing accounts may receive role access directly. New accounts must accept their invitation. No password or permanent ID is generated here.','मौजूदा अकाउंट को सीधे भूमिका मिल सकती है। नए अकाउंट को आमंत्रण स्वीकार करना होगा। यहां पासवर्ड या स्थायी आईडी नहीं बनती।')}</p>
      {error && <p role="alert" className="err">{error}</p>}
      <button className="btn" type="submit" disabled={busy}>{busy?L('Saving…','सेव हो रहा है…'):L('Provision dashboard access','डैशबोर्ड एक्सेस बनाएं')}</button>
      <Link href="/founder/audit">{L('Review audit history','ऑडिट इतिहास देखें')}</Link>
    </form>}
  </section>;
}
