'use client';
import { useState } from 'react';
import { browserDb } from '@/lib/supabase/client';
import { signInWithEmployeeId } from './employee-login-action';
import { GoogleButton } from '@/components/GoogleButton';

// Email + password and Google both end at /leadership/go, which checks role and MFA on the server.
export function LeadershipForm({ text, initialError = '', employeeIdAvailable = false }) {
  const [mode,setMode]=useState('email');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(initialError);

  async function onSubmit(e) {
    e.preventDefault();
    if (busy) return;
    setErr('');
    setBusy(true);
    const fd = new FormData(e.currentTarget);
    try {
      if(mode==='id') {
        const res=await signInWithEmployeeId(fd);
        if(!res?.ok) {setErr(text.failed);return;}
        window.location.assign(res.path);return;
      }
      const { error } = await browserDb().auth.signInWithPassword({
        email: String(fd.get('email') || '').trim(),
        password: String(fd.get('password') || ''),
      });
      if (error) throw error;
      // A document navigation sends the freshly written SSR cookies to /go.
      window.location.assign('/leadership/go');
    } catch (error) {
      setErr(error?.message === 'Invalid login credentials' ? text.failed : (error?.message || text.failed));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="stack" onSubmit={onSubmit}>
      <h1>{text.title}</h1>
      <p className="muted">{text.subtitle}</p>
      <GoogleButton next="/leadership/go" errorText={{ off: text.google_off, failed: text.google_failed }} />
      <div className="or-line"><span>{text.or}</span></div>
      <div className="seg" aria-label={text.signin}>
        <button type="button" className={mode==='email'?'on':''} aria-pressed={mode==='email'} disabled={busy} onClick={()=>{setMode('email');setErr('');}}>{text.use_email}</button>
        <button type="button" className={mode==='id'?'on':''} aria-pressed={mode==='id'} disabled={busy||!employeeIdAvailable} onClick={()=>{setMode('id');setErr('');}}>{text.use_id}</button>
      </div>
      {!employeeIdAvailable && <p className="muted small">{text.id_unavailable}</p>}
      {mode==='id' ? <label className="field"><span className="field-label">{text.employee_id}</span><input key="id" className="input" name="employee_id" required autoComplete="username" autoCapitalize="characters" maxLength={32}/></label>
        : <label className="field"><span className="field-label">{text.email}</span><input key="email" className="input" name="email" type="email" required autoComplete="email" inputMode="email" /></label>}
      <label className="field"><span className="field-label">{text.password}</span>
        <input className="input" name="password" type="password" required autoComplete="current-password" /></label>
      {err ? <p className="form-err" role="alert">{err}</p> : null}
      <button className="btn btn-block" type="submit" disabled={busy}>{busy ? text.loading : text.signin}</button>
    </form>
  );
}
