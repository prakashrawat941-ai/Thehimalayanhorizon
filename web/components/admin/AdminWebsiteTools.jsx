import Link from 'next/link';
export function AdminWebsiteTools({L}){
 const tools=[
 ...[['gallery','Media & Gallery'],['banner','Banners & Ads'],['story','Stories'],['update','Updates & Announcements'],['feature','Feature Highlights'],['location','Location & Contact']].map(([kind,label])=>['/admin/content/'+kind,label,'Create, edit, preview and publish homepage content.']),
 ['/admin/cms?t=locations&new=1',L('Onboard new location','नई जगह जोड़ें'),L('Find existing places, write details, save a draft, then publish.','जगह खोजें, जानकारी लिखें, ड्राफ़्ट सेव करें और प्रकाशित करें।')],
 ['/admin/cms?t=locations',L('Locations & monthly suggestions','स्थान और मासिक सुझाव'),L('Edit coordinates, seasons, photos, featured status and publication.','निर्देशांक, मौसम, फ़ोटो और प्रकाशन बदलें।')],
 ['/admin/cms?t=themes',L('Travel themes & experiences','यात्रा थीम'),L('Create and publish destination categories.','यात्रा श्रेणियाँ बनाएं और प्रकाशित करें।')],
 ['/admin/website',L('Website appearance','वेबसाइट डिज़ाइन'),L('Preview and publish a site colour preset.','वेबसाइट रंग का प्रीव्यू और प्रकाशन।')],
 ['/admin/cms?t=home_sections',L('Homepage editor','होमपेज एडिटर'),L('Edit CMS sections, text, images and order.','सेक्शन, टेक्स्ट, फ़ोटो और क्रम बदलें।')],
 ['/admin/cms?t=itineraries',L('Travel packages','यात्रा पैकेज'),L('Write and publish itineraries and budgets.','यात्रा प्लान और बजट प्रकाशित करें।')],
 ['/admin/reviews',L('Customer reviews','ग्राहक रिव्यू'),L('Moderate genuine traveller feedback.','असली रिव्यू की जाँच करें।')],
 ['/admin/settings',L('Network, contact & pages','नेटवर्क और पेज'),L('Edit approved office coordinates, Google review settings, FAQs and public details.','कार्यालय निर्देशांक, Google रिव्यू, FAQ और जानकारी बदलें।')],
 ['/admin/approvals',L('Partners & approvals','पार्टनर और मंज़ूरी'),L('Review pending applications and listings.','आवेदन और लिस्टिंग की जाँच करें।')],
 ['/admin/cab',L('Instant Cab operations','इंस्टेंट कैब संचालन'),L('Open the existing cab monitor and safety tools.','कैब मॉनिटर और सुरक्षा टूल खोलें।')],
 ['/admin/bookings',L('Booking monitor','बुकिंग मॉनिटर'),L('Review existing booking records.','बुकिंग रिकॉर्ड देखें।')],
 ['/admin/tickets',L('Customer support','ग्राहक सहायता'),L('Handle existing support tickets.','सहायता टिकट देखें।')],
 ];
 return <section className="ds-panel stack"><div className="ds-head"><div className="grow"><h2>{L('Website & operations workspace','वेबसाइट और संचालन')}</h2><p className="muted">{L('Use your existing authorized admin tools. Founder-only actions remain restricted.','अधिकृत एडमिन टूल इस्तेमाल करें। Founder के अधिकार सुरक्षित हैं।')}</p></div><Link href="/" className="btn btn-ghost" target="_blank" rel="noopener noreferrer">{L('View website','वेबसाइट देखें')}</Link></div><div className="ds-stats">{tools.map(([href,name,desc])=><Link className="ds-stat" key={href} href={href}><strong>{name}</strong><span className="small muted">{desc}</span><span>{L('Open →','खोलें →')}</span></Link>)}</div></section>
}