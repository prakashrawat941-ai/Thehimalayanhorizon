'use client';
import {useState} from 'react';
import Link from 'next/link';
import {formatPaise,pick,STATUS_LABEL} from '@/lib/management/approval-requests.mjs';
export function CapitalRequests({register,role,lang,kind='finance'}){
 const L=(en,hi)=>lang==='hi'?hi:en;
 const [status,setStatus]=useState('all');
 const [search,setSearch]=useState('');
 const marketing=kind==='marketing';
 const rows=register?.rows||[];
 const filtered=rows.filter(r=>(status==='all'||status===r.status)&&[r.title,r.public_id].some(v=>String(v||'').toLowerCase().includes(search.trim().toLowerCase())));
 return <section className="dsx-card stack" aria-labelledby="capital-register">
 <h2 id="capital-register">{marketing?L('Marketing campaign request register','मार्केटिंग अभियान अनुरोध रजिस्टर'):L('Financial request register','वित्तीय अनुरोध रजिस्टर')}</h2>
 <p className="muted">{marketing?L('Campaign approval requests only. Requested budget is not actual ad spend. Approval does not publish an advertisement.','केवल अभियान मंज़ूरी अनुरोध। अनुरोधित बजट वास्तविक विज्ञापन खर्च नहीं है। मंज़ूरी से विज्ञापन प्रकाशित नहीं होता।'):L('Recent expenditure and authorized investment requests. Amounts are requested values, not paid expenses, investor balances or revenue.','हाल के खर्च और अधिकृत निवेश अनुरोध। राशि अनुरोध की है, भुगतान किए गए खर्च, निवेशक शेष या आय की नहीं।')}</p>
 {!register?.connected?<p role="alert">{L('Requests unavailable. No totals confirmed.','अनुरोध उपलब्ध नहीं। राशि की पुष्टि नहीं।')}</p>:<>
 <p>{register.truncated?L('Showing the latest 50 records only.','केवल नवीनतम 50 रिकॉर्ड।'):L('Showing up to 50 recent records.','अधिकतम 50 हाल के रिकॉर्ड।')}</p>
 <label>{L('Search request','अनुरोध खोजें')}<input type="search" value={search} onChange={e=>setSearch(e.target.value)}/></label>
 <label>{L('Status','स्थिति')}<select value={status} onChange={e=>setStatus(e.target.value)}><option value="all">{L('All','सभी')}</option>{Object.keys(STATUS_LABEL).map(s=><option key={s} value={s}>{pick(STATUS_LABEL[s],lang)}</option>)}</select></label>
 <div style={{overflowX:'auto'}}><table style={{width:'100%',textAlign:'start',borderCollapse:'collapse'}}><thead><tr>{[L('Request','अनुरोध'),L('Requested amount','अनुरोधित राशि'),L('Status','स्थिति'),L('Submitted (IST)','भेजा गया (IST)')].map(v=><th scope="col" key={v} style={{padding:8}}>{v}</th>)}</tr></thead><tbody>{filtered.map(r=><tr key={r.public_id}><th scope="row" style={{textAlign:'start',padding:8}}>{r.title}<div className="muted">{r.public_id} · {r.category}</div></th><td style={{padding:8}}>{formatPaise(typeof r.amount_paise==='number'?r.amount_paise:typeof r.amount_paise==='string'&&/^\d+$/.test(r.amount_paise)?Number(r.amount_paise):null)}</td><td style={{padding:8}}>{r.status==='applied'&&r.recordOnly?(marketing?L('Decision recorded — not published','निर्णय दर्ज — प्रकाशित नहीं'):L('Decision recorded — no payment','निर्णय दर्ज — भुगतान नहीं')):pick(STATUS_LABEL[r.status]||r.status,lang)}</td><td style={{padding:8}}>{new Date(r.submitted_at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})}</td></tr>)}</tbody></table></div>
 {!filtered.length&&<p>{L('No matching requests in this view.','इस सूची में कोई मिलता अनुरोध नहीं।')}</p>}
 <p role="status">{filtered.length} / {rows.length} {L('records in view','सूची में रिकॉर्ड')}</p>
 </>}
 <Link className="btn btn-ghost" href={role==='founder'?'/founder/approval-center':role==='co_founder'?'/co-founder/approval-center':'/ceo/approval-center'}>{L('Open central approvals to submit or review','भेजने या समीक्षा के लिए मंज़ूरी केंद्र खोलें')}</Link>
 </section>;
}
