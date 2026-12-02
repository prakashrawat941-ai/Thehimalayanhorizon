import Link from 'next/link';
export function BusinessSnapshot({snapshot,lang}){
 const L=(en,hi)=>lang==='hi'?hi:en;
 const fields=[
 ['homestayRequests',L('Homestay request records','होमस्टे अनुरोध रिकॉर्ड')],
 ['cabBookings',L('Cab booking records','कैब बुकिंग रिकॉर्ड')],
 ['pendingPartners',L('Pending partner records','लंबित पार्टनर रिकॉर्ड')],
 ['approvedPartners',L('Approved partner records','स्वीकृत पार्टनर रिकॉर्ड')],
 ['activeOffices',L('Active office records','सक्रिय कार्यालय रिकॉर्ड')],
 ['openApprovals',L('Pending approval records','लंबित मंज़ूरी रिकॉर्ड')]
 ];
 return <section className="dsx-card stack" aria-labelledby="business-snapshot">
 <h2 id="business-snapshot">{L('Business record snapshot','व्यावसायिक रिकॉर्ड सारांश')}</h2>
 <p className="muted">{L('All-time record counts visible to your signed-in account. Booking records include all statuses; not completed trips, unique customers, recognized revenue or verified company totals.','आपके साइन-इन खाते को उपलब्ध सभी समय के रिकॉर्ड। बुकिंग रिकॉर्ड में सभी स्थितियाँ शामिल हैं; ये पूरी यात्राएँ, अलग ग्राहक, मान्य आय या सत्यापित कंपनी योग नहीं हैं।')}</p>
 <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))',gap:12}}>
 {fields.map(([key,label])=><div className="dsx-card" key={key}><p>{label}</p><strong style={{fontSize:'1.5rem'}}>{snapshot?.[key]==null?'—':snapshot[key].toLocaleString('en-IN')}</strong>{snapshot?.[key]==null&&<p role="status">{L('Unavailable','उपलब्ध नहीं')}</p>}</div>)}
 </div>
 <nav aria-label={L('Business modules','व्यावसायिक मॉड्यूल')} style={{display:'flex',flexWrap:'wrap',gap:8}}>
 {[[ '/founder/capital',L('Capital','कैपिटल')],['/founder/growth',L('Growth','ग्रोथ')],['/founder/village',L('Village offices','ग्राम कार्यालय')],['/founder/approval-center',L('Approvals','मंज़ूरी')]].map(([href,label])=><Link key={href} className="btn btn-ghost" href={href}>{label}</Link>)}
 </nav></section>;
}
