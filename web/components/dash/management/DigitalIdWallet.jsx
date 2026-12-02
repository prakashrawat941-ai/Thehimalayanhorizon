'use client';
import { useState } from 'react';
import { browserDb } from '@/lib/supabase/client';

export function DigitalIdWallet({ identity, reference, lang, initialStatus }) {
 const L=(en,hi)=>lang==='hi'?hi:en;
 const [status,setStatus]=useState(initialStatus);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('');
 const [checkedAt,setCheckedAt]=useState(null);
 async function refresh(print=false){
   if(busy)return;
   setBusy(true);setStatus('checking');setMessage('');
   try{
     const {data,error}=await browserDb().rpc('my_digital_id');
     if(error||data?.status!=='issued'){setStatus(data?.status||'unavailable');setMessage(L('Card is not currently confirmed valid. Reload the page.','कार्ड की वर्तमान वैधता की पुष्टि नहीं हुई। पेज फिर खोलें।'));return;}
     // Ensure the fresh issuance is the same record shown in the wallet.
     const {data:request,error:lookupError}=await browserDb().from('approval_requests').select('id').eq('public_id',data.approvalId).eq('category','digital_id').maybeSingle();
     if(lookupError||request?.id!==reference){setStatus('unavailable');setMessage(L('Card record changed. Reload the page.','कार्ड रिकॉर्ड बदला है। पेज फिर खोलें।'));return;}
     setStatus('issued');setCheckedAt(new Date().toISOString());
     if(print) setMessage(L('Validity checked. Use the browser print menu and choose Save as PDF. A printed card is not proof of current validity.','वैधता जाँची गई। ब्राउज़र के प्रिंट मेनू से PDF सेव करें। प्रिंट वर्तमान वैधता का प्रमाण नहीं है।'));
   }catch{setStatus('unavailable');setMessage(L('Verification unavailable.','सत्यापन उपलब्ध नहीं।'))}
   finally{setBusy(false)}
 }
 if(!identity||!reference||initialStatus!=='issued')return null;
 return <section className="dsx-card stack" aria-labelledby="wallet-title">
   <h2 id="wallet-title">{L('My digital ID wallet','मेरी डिजिटल आईडी')}</h2>
   {status==='issued'&&<article className="thg-issued-card" style={{border:'1px solid #8aa6ca',borderRadius:16,background:'#102b50',color:'#fff',padding:20,maxWidth:440,overflowWrap:'anywhere'}}>
     <p style={{fontWeight:700}}>THE HIMALAYAS GROUP</p>
     <p>{L('ISSUED CORPORATE ID — INTERNAL USE','जारी कॉर्पोरेट आईडी — आंतरिक उपयोग')}</p>
     <dl><dt>{L('Name','नाम')}</dt><dd>{identity.full_name}</dd><dt>{L('Designation','पद')}</dt><dd>{identity.designation||'—'}</dd><dt>{L('Employee ID','कर्मचारी आईडी')}</dt><dd><strong>{identity.employee_id}</strong></dd><dt>{L('Office','कार्यालय')}</dt><dd>{identity.office_label||'—'}</dd><dt>{L('Internal verification reference','आंतरिक सत्यापन संदर्भ')}</dt><dd><code>{reference}</code></dd></dl>
     <p>{L('Founder verification required before relying on a saved copy.','सेव की गई प्रति पर भरोसा करने से पहले संस्थापक सत्यापन आवश्यक है।')}</p>
   </article>}
   <p role="status">{status==='issued'?L('Issued record — check before use','जारी रिकॉर्ड — उपयोग से पहले जाँचें'):L('Card not confirmed valid','कार्ड वैध होने की पुष्टि नहीं')}</p>
   {checkedAt&&<p className="muted">{L('Last checked (UTC)','अंतिम जाँच (UTC)')}: {checkedAt}</p>}
   <button className="btn" disabled={busy} onClick={()=>refresh()}>{L('Check validity','वैधता जाँचें')}</button>
   {status==='issued'&&<button className="btn btn-ghost" disabled={busy} onClick={()=>refresh(true)}>{L('Check before saving PDF','PDF सेव करने से पहले जाँचें')}</button>}
   {message&&<p role="status">{message}</p>}
 </section>;
}
