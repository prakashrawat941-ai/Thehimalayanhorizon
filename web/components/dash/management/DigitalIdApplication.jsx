'use client';
import { useEffect, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { browserDb } from '@/lib/supabase/client';

const STATES = {
  not_requested:['Not requested','आवेदन नहीं किया'],
  pending_ceo:['Awaiting CEO review','CEO समीक्षा लंबित'],
  pending_founder:['Awaiting Founder approval','संस्थापक अनुमोदन लंबित'],
  approved:['Approved — awaiting issuance','अनुमोदित — कार्ड जारी होना बाकी'],
  applying:['Issuance in progress','कार्ड जारी होने की प्रक्रिया'],
  applied:['Request applied — issuance not confirmed','आवेदन पूरा — कार्ड जारी होने की पुष्टि नहीं'],
  issued:['Issued — internal record only','जारी — केवल आंतरिक रिकॉर्ड'],
  revision_required:['Revision required','संशोधन आवश्यक'],
  rejected:['Rejected','अस्वीकृत'],
  withdrawn:['Withdrawn','वापस लिया गया'],
  failed:['Issuance failed','कार्ड जारी नहीं हुआ'],
  revoked:['Revoked','रद्द'],
  invalidated:['Identity changed — new approval required','पहचान बदली — नया अनुमोदन आवश्यक'],
  unavailable:['Unavailable','उपलब्ध नहीं'],
};

export function DigitalIdApplication({ state, lang, role }) {
  const L = (en,hi)=>lang==='hi'?hi:en;
  const [error,setError]=useState('');
  const [submitted,setSubmitted]=useState(false);
  const [busy,start]=useTransition();
  const idempotency=useRef(null);
  const router=useRouter();
  const status=state?.status;
  // A refreshed server record is authoritative, including a changed approval status.
  useEffect(()=>{setSubmitted(false);setError('');idempotency.current=null;},[status,state?.approvalId]);
  const label=Object.hasOwn(STATES,status)?L(...STATES[status]):L('Service unavailable','सेवा उपलब्ध नहीं');
  const canApply=['not_requested','rejected','withdrawn','revoked','invalidated'].includes(status)&&role!=='founder'&&!submitted;
  function submit(){
    if(!canApply||busy)return;
    setError('');
    start(async()=>{
      try {
        idempotency.current ??= crypto.randomUUID();
        const {data,error:rpcError}=await browserDb().rpc('digital_id_apply',{p_idempotency_key:idempotency.current});
        if(rpcError||!data?.uuid){setError(L('Could not confirm request. Refresh before retrying.','आवेदन की पुष्टि नहीं हुई। फिर प्रयास से पहले रिफ्रेश करें।'));return;}
        setSubmitted(true);
        router.refresh();
      }catch{setError(L('Request could not be confirmed.','आवेदन की पुष्टि नहीं हुई।'));}
    });
  }
  return <section className="dsx-card stack" aria-labelledby="digital-id-application-title">
    <h2 id="digital-id-application-title">{L('Digital ID application','डिजिटल आईडी आवेदन')}</h2>
    <p role="status">{submitted?L('Request submitted. Refresh to see the latest decision.','आवेदन भेजा गया। नवीनतम निर्णय देखने के लिए रिफ्रेश करें।'):label}</p>
    {state?.approvalId?<p>{L('Approval reference','अनुमोदन संदर्भ')}: <code>{state.approvalId}</code></p>:null}
    {role==='founder'?<p>{L('Founder self-issuance is disabled pending an independent review policy.','स्वतंत्र समीक्षा नीति तक संस्थापक स्वयं कार्ड जारी नहीं कर सकते।')}</p>:null}
    {canApply?<button type="button" className="btn" onClick={submit} disabled={busy}>{busy?L('Submitting…','भेज रहे हैं…'):L('Apply for Digital ID','डिजिटल आईडी के लिए आवेदन करें')}</button>:null}
    {error?<p role="alert">{error}</p>:null}
    <p className="muted">{L('QR verification, official card download and public verification are not enabled.','QR सत्यापन, आधिकारिक कार्ड डाउनलोड और सार्वजनिक सत्यापन चालू नहीं हैं।')}</p>
  </section>;
}
