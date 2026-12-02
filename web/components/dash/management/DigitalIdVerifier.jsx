'use client';
import { useState, useTransition } from 'react';
import { verifyDigitalId,revokeDigitalId } from '@/app/(management)/management/digital-id-actions';

const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export function DigitalIdVerifier({ lang }) {
 const L=(en,hi)=>lang==='hi'?hi:en;
 const [ref,setRef]=useState('');
 const [checked,setChecked]=useState(null);
 const [reason,setReason]=useState('');
 const [error,setError]=useState('');
 const [busy,start]=useTransition();
 const statuses={valid:L('Valid at time of check','जाँच के समय वैध'),revoked:L('Revoked','रद्द'),invalidated:L('Invalidated','अमान्य'),not_found:L('Not found','नहीं मिला')};
 async function read(id){
   const data=await verifyDigitalId(id);
   if(!data?.ok||!Object.hasOwn(statuses,data.status))throw new Error('Verification unavailable');
   setChecked({id,...data});
 }
 function verify(e){
   e.preventDefault(); if(busy)return;
   const id=ref.trim();
   setChecked(null);setError('');setReason('');
   if(!uuid.test(id)){setError(L('Enter the full verification reference.','पूरा सत्यापन संदर्भ भरें।'));return;}
   start(async()=>{try{await read(id)}catch{setError(L('Verification failed. No validity confirmed.','सत्यापन विफल। वैधता की पुष्टि नहीं हुई।'))}});
 }
 function revoke(e){
   e.preventDefault();if(busy||!checked||!['valid','invalidated'].includes(checked.status))return;
   const id=checked.id;const note=reason.trim();if(note.length<3||note.length>500)return;
   setChecked(null);setError('');
   start(async()=>{try{
     const data=await revokeDigitalId(id,note);
     if(!data?.ok||data.status!=='revoked')throw new Error('Revocation not confirmed');
     setChecked({id,...data});setReason('');
   }catch{setError(L('Revocation result not confirmed. Verify again before retrying.','रद्द करने की पुष्टि नहीं हुई। फिर प्रयास से पहले सत्यापित करें।'))}});
 }
 return <section className="dsx-card stack">
   <h2>{L('Internal verification and revocation','आंतरिक सत्यापन और रद्द करना')}</h2>
   <p>{L('Enter the private reference shared by the employee. Founder MFA is required.','कर्मचारी द्वारा साझा निजी संदर्भ भरें। संस्थापक MFA आवश्यक है।')}</p>
   <form className="stack" onSubmit={verify}>
     <label className="dsx-fld">{L('Verification reference','सत्यापन संदर्भ')}<input value={ref} required maxLength={36} autoComplete="off" disabled={busy} onChange={e=>{setRef(e.target.value);setChecked(null);setError('')}}/></label>
     <button className="btn" disabled={busy}>{L('Check current validity','वर्तमान वैधता जाँचें')}</button>
   </form>
   {checked&&<div className="stack" role="status"><strong>{statuses[checked.status]}</strong>
     {checked.checkedAt&&<p>{L('Verified (UTC)','सत्यापन (UTC)')}: <time dateTime={checked.checkedAt}>{checked.checkedAt}</time></p>}
     {checked.status==='valid'&&checked.identity&&<dl><dt>{L('Name','नाम')}</dt><dd>{checked.identity.fullName}</dd><dt>{L('Employee ID','कर्मचारी आईडी')}</dt><dd>{checked.identity.employeeId}</dd><dt>{L('Designation','पद')}</dt><dd>{checked.identity.designation||'—'}</dd></dl>}
     <p className="muted">{L('A saved result is not proof of current validity. Check again before relying on it.','पुराना परिणाम वर्तमान वैधता का प्रमाण नहीं है। भरोसा करने से पहले फिर जाँचें।')}</p>
   </div>}
   {checked&&['valid','invalidated'].includes(checked.status)&&<form className="stack" onSubmit={revoke}><label className="dsx-fld">{L('Reason for permanent revocation','स्थायी रूप से रद्द करने का कारण')}<textarea required minLength={3} maxLength={500} value={reason} disabled={busy} onChange={e=>setReason(e.target.value)}/></label><button className="btn" disabled={busy}>{L('Permanently revoke this card','यह कार्ड स्थायी रूप से रद्द करें')}</button></form>}
   {error&&<p role="alert">{error}</p>}
 </section>;
}
