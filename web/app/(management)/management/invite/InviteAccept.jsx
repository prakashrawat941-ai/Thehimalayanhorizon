'use client';
import Link from 'next/link';
import { useEffect, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { browserDb } from '@/lib/supabase/client';
import { acceptInvite } from '../dashboard-actions';

async function establishInvitationSession() {
  const url = new URL(window.location.href);
  const fragment = new URLSearchParams(url.hash.slice(1));
  const hasError = url.searchParams.has('error') || fragment.has('error');
  const accessToken = fragment.get('access_token');
  const refreshToken = fragment.get('refresh_token');
  if (url.hash && (hasError || accessToken || refreshToken)) {
    window.history.replaceState(window.history.state, '', url.pathname + url.search);
  }
  if (hasError || !!accessToken !== !!refreshToken) return 'invalid';

  const auth = browserDb().auth;
  // Email invites may deliver implicit tokens to the app's normal PKCE browser client.
  const { data, error } = accessToken
    ? await auth.setSession({ access_token: accessToken, refresh_token: refreshToken })
    : await auth.getSession();
  return error ? 'invalid' : data.session ? 'ready' : 'signed_out';
}

export default function InviteAccept({ lang }) {
  const L = (en, hi) => lang === 'hi' ? hi : en;
  const [state, setState] = useState('loading');
  const [error, setError] = useState('');
  const [useClaim, setUseClaim] = useState(false);
  const [code, setCode] = useState('');
  const [busy, start] = useTransition();
  const router = useRouter();

  const sessionCheck = useRef(null);
  useEffect(() => {
    let active = true;
    sessionCheck.current ??= establishInvitationSession();
    sessionCheck.current.then((status) => {
      if (active) setState(status);
    }).catch(() => { if (active) setState('invalid'); });
    return () => { active = false; };
  }, []);

  return <section className="dsx-card">
    <h1>{L('Join The Himalayan Horizon team','द हिमालयन होराइजन की टीम में शामिल हों')}</h1>
    <p>{L('Use the email that received this invitation. Your team dashboard requires two-step verification.','आमंत्रण वाले ईमेल का इस्तेमाल करें। आपके टीम डैशबोर्ड के लिए दो-चरण सत्यापन ज़रूरी है।')}</p>
    {state === 'loading' ? <p role="status">{L('Checking invitation…','आमंत्रण की जाँच हो रही है…')}</p> : null}
    {state === 'invalid' ? <p role="alert">{L('This link could not be opened. Ask the Founder to resend it.','यह लिंक नहीं खुल सका। संस्थापक से इसे फिर भेजने के लिए कहें।')}</p> : null}
    {state === 'signed_out' ? <Link className="btn" href="/login?next=%2Fmanagement%2Finvite">{L('Sign in','साइन इन करें')}</Link> : null}
    {state === 'ready' ? <div className="stack">
      <label><input type="checkbox" checked={useClaim} disabled={busy} onChange={e => { setUseClaim(e.target.checked); setError(''); setCode(''); }} /> {L('I received a one-time claim code','मुझे एक बार इस्तेमाल होने वाला क्लेम कोड मिला है')}</label>
      <form className="stack" onSubmit={e => {
        e.preventDefault();
        if (busy) return;
        setError('');
        const submittedCode = code.trim().toUpperCase();
        if (useClaim && !/^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(submittedCode)) {
          setError(L('Enter the full claim code in the format XXXX-XXXX-XXXX.','पूरा क्लेम कोड XXXX-XXXX-XXXX के प्रारूप में भरें।'));
          return;
        }
        start(async () => {
          try {
            if (useClaim) {
              setCode('');
              const { data, error: claimError } = await browserDb().rpc('claim_leadership_account', { p_code: submittedCode });
              if (claimError || !data?.ok) {
                setError(data?.reason === 'wrong_code'
                  ? L('Incorrect code. Attempts left: ','गलत कोड। शेष प्रयास: ') + data.attemptsLeft
                  : L('Claim unavailable. Confirm your invited email or ask the Founder for a new code.','क्लेम उपलब्ध नहीं है। आमंत्रित ईमेल सत्यापित करें या संस्थापक से नया कोड माँगें।'));
                return;
              }
            }
            const result = await acceptInvite();
            if (result.ok) router.replace(result.path === '/account' ? result.path : '/management/onboarding');
            else if (result.message?.includes('CLAIM_CODE_REQUIRED')) {
              setUseClaim(true);
              setError(L('This invitation requires the claim code provided by the Founder.','इस आमंत्रण के लिए संस्थापक का क्लेम कोड आवश्यक है।'));
            } else setError(result.message);
          } catch {
            setError(L('Could not confirm the invitation. Sign in again or contact the Founder.','आमंत्रण की पुष्टि नहीं हुई। फिर से साइन इन करें या संस्थापक से संपर्क करें।'));
          }
        });
      }}>
        {useClaim ? <label className="dsx-fld">{L('One-time claim code','एक बार इस्तेमाल होने वाला क्लेम कोड')}<input type="password" value={code} onChange={e => setCode(e.target.value)} maxLength={14} autoComplete="off" required disabled={busy} placeholder="XXXX-XXXX-XXXX" /></label> : null}
        <button className="btn" type="submit" disabled={busy}>{busy ? L('Checking…','जाँच हो रही है…') : L('Accept invitation','आमंत्रण स्वीकार करें')}</button>
      </form>
    </div> : null}
    {error ? <p role="alert">{error}</p> : null}
  </section>;
}
