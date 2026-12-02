import Link from 'next/link';
import { MANAGEMENT_ROLES, WORKSPACES, PERMISSIONS } from '@/lib/management/permissions';

// Informational only: no permission grant, no editable client-side authority.
export function RoleOverview({members,lang}){
 const L=(en,hi)=>lang==='hi'?hi:en;
 const labels={founder:'Founder',ceo:'CEO',co_founder:'Co-Founder',employee:L('Employee','कर्मचारी'),coo:'COO',manager:L('Manager','प्रबंधक')};
 const roles=[...MANAGEMENT_ROLES,'coo','manager'];
 return <section className="dsx-card stack" aria-labelledby="role-overview">
 <h2 id="role-overview">{L('Corporate roles and access overview','कॉर्पोरेट भूमिकाएँ और एक्सेस')}</h2>
 <p className="muted">{L('Workspace routes and visible membership counts only. Individual actions still require server authorization and database policies.','केवल कार्यक्षेत्र रूट और उपलब्ध सदस्य संख्या। प्रत्येक कार्रवाई के लिए सर्वर और डेटाबेस अनुमति आवश्यक है।')}</p>
 <div style={{overflowX:'auto'}}><table style={{width:'100%',textAlign:'start',borderCollapse:'collapse'}}><thead><tr>
 {[L('Role','भूमिका'),L('Visible memberships','उपलब्ध सदस्य'),L('Workspace','कार्यक्षेत्र'),L('Security','सुरक्षा')].map(t=><th scope="col" key={t} style={{padding:8}}>{t}</th>)}
 </tr></thead><tbody>{roles.map(r=><tr key={r}><th scope="row" style={{textAlign:'start',padding:8}}>{labels[r]}</th><td style={{padding:8}}>{members.filter(m=>m.role===r).length}</td><td style={{padding:8}}>{WORKSPACES[r]||L('Not enabled','सक्रिय नहीं')}</td><td style={{padding:8}}>{WORKSPACES[r]?L('Role + MFA required','भूमिका + MFA आवश्यक'):L('No workspace routing','कार्यक्षेत्र रूट नहीं')}</td></tr>)}</tbody></table></div>
 <p>{L('Membership changes use the existing Founder access workflow. Custom permissions and temporary delegation are not enabled.','सदस्य बदलाव मौजूदा संस्थापक एक्सेस वर्कफ़्लो से होते हैं। कस्टम अनुमति और अस्थायी अधिकार सक्रिय नहीं हैं।')}</p>
 <details><summary>{L('Permission vocabulary (planned policy keys, not active grants)','अनुमति शब्दावली (प्रस्तावित नीति, सक्रिय अनुमति नहीं)')}</summary><ul>{Object.values(PERMISSIONS).map(p=><li key={p}><code>{p}</code></li>)}</ul></details>
 <Link href="/founder/audit" className="btn btn-ghost">{L('Open audit history','ऑडिट इतिहास खोलें')}</Link>
 </section>;
}
