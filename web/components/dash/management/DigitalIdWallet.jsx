'use client';
import { useState } from 'react';
import { flushSync } from 'react-dom';
import { digitalIdQr } from '@/lib/management/digital-id-qr.mjs';
import { downloadVerifiedId } from '@/lib/management/download-verified-id';
import { checkOwnDigitalId } from '@/app/(management)/management/digital-id-actions';

export function DigitalIdWallet({ identity, reference, lang, initialStatus }) {
 const L=(en,hi)=>lang==='hi'?hi:en;
 const [status,setStatus]=useState(initialStatus);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('');
 const [checkedAt,setCheckedAt]=useState(null);
 async function refresh(mode='check'){
   if(busy)return;
   setBusy(true);setStatus('checking');setMessage('');setCheckedAt(null);
   try{
     const result=await checkOwnDigitalId(reference);
     if(!result?.ok||result.status!=='issued'){setStatus('unavailable');setMessage(L('Card is not currently confirmed valid. Reload the page.','कार्ड की वर्तमान वैधता की पुष्टि नहीं हुई। पेज फिर खोलें।'));return;}
     const time=result.checkedAt;
     if(mode==='download'){
       setStatus('issued');setCheckedAt(time);
       await downloadVerifiedId(identity,reference,time);
       setMessage(L('PDF download requested. Verify the saved copy before use.','PDF डाउनलोड अनुरोध भेजा गया। उपयोग से पहले सेव की गई प्रति सत्यापित करें।'));
     }else if(mode==='print'){
       // Commit the freshly verified card before invoking the browser's print dialog.
       flushSync(()=>{setStatus('issued');setCheckedAt(time);});
       setMessage(L('Choose Save as PDF in your browser print dialog if available. A saved card is not proof of current validity.','यदि उपलब्ध हो तो ब्राउज़र प्रिंट में PDF सेव करें। सेव किया कार्ड वर्तमान वैधता का प्रमाण नहीं है।'));
       window.print();
     }else{setStatus('issued');setCheckedAt(time);}
   }catch{setStatus('unavailable');setMessage(L('Verification unavailable.','सत्यापन उपलब्ध नहीं।'))}
   finally{setBusy(false)}
 }
 if(!identity||!reference||initialStatus!=='issued')return null;
 return <section className="dsx-card stack" aria-labelledby="wallet-title">
   <style>{'@media print { body:has(.thg-issued-card) * { visibility: hidden !important; } body:has(.thg-issued-card) .thg-issued-card, body:has(.thg-issued-card) .thg-issued-card * { visibility: visible !important; } body:has(.thg-issued-card) .thg-issued-card { position: absolute; top: 0; left: 0; width: 90mm; max-width: 95%; color: #111 !important; background: #fff !important; border: 1px solid #333 !important; break-inside: avoid; } }'}</style>
   <h2 id="wallet-title">{L('My digital ID wallet','मेरी डिजिटल आईडी')}</h2>
   {status==='issued'&&<article className="thg-issued-card" style={{border:'1px solid #8aa6ca',borderRadius:16,background:'#102b50',color:'#fff',padding:20,maxWidth:440,overflowWrap:'anywhere'}}>
     <p style={{fontWeight:700}}>THE HIMALAYAS GROUP</p>
     <p>{L('ISSUED CORPORATE ID — INTERNAL USE','जारी कॉर्पोरेट आईडी — आंतरिक उपयोग')}</p>
     <dl><dt>{L('Name','नाम')}</dt><dd>{identity.full_name}</dd><dt>{L('Designation','पद')}</dt><dd>{identity.designation||'—'}</dd><dt>{L('Employee ID','कर्मचारी आईडी')}</dt><dd><strong>{identity.employee_id}</strong></dd><dt>{L('Office','कार्यालय')}</dt><dd>{identity.office_label||'—'}</dd><dt>{L('Internal verification reference','आंतरिक सत्यापन संदर्भ')}</dt><dd><code>{reference}</code></dd></dl>
     <svg aria-label={L('Internal verification QR reference','आंतरिक सत्यापन QR संदर्भ')} role="img" viewBox="0 0 37 37" width="148" height="148" shapeRendering="crispEdges" style={{background:'#fff',display:'block',maxWidth:'100%'}}><rect width="37" height="37" fill="#fff"/><path fill="#000" d={digitalIdQr(reference).flatMap((row,y)=>row.map((v,x)=>v?'M'+(x+4)+' '+(y+4)+'h1v1h-1z':'')).join('')}/></svg>
     <p>{L('Scan the reference and enter it in the Founder internal verifier. The QR alone does not verify identity.','संदर्भ स्कैन करके संस्थापक के आंतरिक सत्यापक में भरें। केवल QR पहचान सत्यापित नहीं करता।')}</p>
     {checkedAt&&<p>{L('Last verified (UTC)','अंतिम सत्यापन (UTC)')}: {checkedAt}</p>}
     <p>{L('Founder verification required before relying on a saved copy.','सेव की गई प्रति पर भरोसा करने से पहले संस्थापक सत्यापन आवश्यक है।')}</p>
   </article>}
   <p role="status">{status==='issued'?L('Issued record — check before use','जारी रिकॉर्ड — उपयोग से पहले जाँचें'):L('Card not confirmed valid','कार्ड वैध होने की पुष्टि नहीं')}</p>
   {checkedAt&&<p className="muted">{L('Last checked (UTC)','अंतिम जाँच (UTC)')}: {checkedAt}</p>}
   <button className="btn" disabled={busy} onClick={()=>refresh()}>{L('Check validity','वैधता जाँचें')}</button>
   {status==='issued'&&<button className="btn btn-ghost" disabled={busy} onClick={()=>refresh('print')}>{L('Verify & print / save as PDF','सत्यापित करके प्रिंट / PDF सेव करें')}</button>}
   {status==='issued'&&<button className="btn" disabled={busy} onClick={()=>refresh('download')}>{L('Verify & download PDF','सत्यापित करके PDF डाउनलोड करें')}</button>}
   {message&&<p role="status">{message}</p>}
 </section>;
}
