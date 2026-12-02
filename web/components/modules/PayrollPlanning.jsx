'use client';
import {useState} from 'react';
import {previewPayroll} from '@/lib/management/payroll-preview.mjs';
const initial={basic:'0',allowances:'0',incentives:'0',deductions:'0'};
const money=paise=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(paise/100);
export function PayrollPlanning({lang}){
 const L=(en,hi)=>lang==='hi'?hi:en;
 const [values,setValues]=useState(initial);
 const result=previewPayroll(values);
 const fields=[['basic',L('Basic salary','मूल वेतन')],['allowances',L('Approved allowances (manual)','स्वीकृत भत्ते (मैनुअल)')],['incentives',L('Approved incentives (manual)','स्वीकृत प्रोत्साहन (मैनुअल)')],['deductions',L('Approved deductions (manual)','स्वीकृत कटौती (मैनुअल)')]];
 return <section className="dsx-card stack" aria-labelledby="payroll-planning">
 <h2 id="payroll-planning">{L('Payroll planning preview','वेतन योजना पूर्वावलोकन')}</h2>
 <p>{L('Private arithmetic preview only. No employee salary records, payroll runs, statutory calculation, storage or payments. Do not enter confidential employee identifiers.','केवल निजी गणना पूर्वावलोकन। कर्मचारी वेतन रिकॉर्ड, पेरोल, वैधानिक गणना, भंडारण या भुगतान नहीं। गोपनीय कर्मचारी पहचान न भरें।')}</p>
 <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))',gap:12}}>
 {fields.map(([key,label])=><label key={key} className="dsx-fld">{label} (₹)<input inputMode="decimal" value={values[key]} maxLength={12} onChange={e=>setValues(v=>({...v,[key]:e.target.value}))}/></label>)}
 </div>
 {result.ok?<dl aria-live="polite"><dt>{L('Gross preview','सकल पूर्वावलोकन')}</dt><dd>{money(result.grossPaise)}</dd><dt>{L('Deductions entered','दर्ज कटौती')}</dt><dd>{money(result.deductionsPaise)}</dd><dt>{L('Net preview — not approved payroll','शुद्ध पूर्वावलोकन — स्वीकृत पेरोल नहीं')}</dt><dd><strong>{money(result.netPaise)}</strong></dd></dl>:<p role="alert">{result.error==='deductions_exceed_gross'?L('Deductions cannot exceed gross.','कटौती सकल से अधिक नहीं हो सकती।'):L('Enter non-negative rupee amounts with up to two decimals.','दो दशमलव तक गैर-ऋणात्मक राशि भरें।')}</p>}
 <button className="btn btn-ghost" type="button" onClick={()=>setValues(initial)}>{L('Reset preview','पूर्वावलोकन रीसेट करें')}</button>
 <p className="muted">{L('Attendance, leave, statutory deductions, salary approval and payslip issuance remain gated until verified policies and backend are ready.','उपस्थिति, छुट्टी, वैधानिक कटौती, वेतन मंजूरी और पर्ची जारी करना सत्यापित नीति और बैकएंड तक बंद हैं।')}</p>
 </section>;
}
