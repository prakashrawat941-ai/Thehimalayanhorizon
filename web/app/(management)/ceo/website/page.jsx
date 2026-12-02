import Link from 'next/link';
import { getT } from '@/lib/i18n/server';
import { requireManagement } from '@/lib/management/guard';
import { Icon } from '@/components/Icon';

export const metadata = { title:'Website oversight', robots:{index:false,follow:false} };

export default async function CeoWebsite(){
 const {mfaNeeded}=await requireManagement('ceo','/ceo/website');
 if(mfaNeeded)return null;
 const {L}=await getT();
 const pages=[
  ['/','home','Homepage','होमपेज'],
  ['/destinations','mountain','Destinations','गंतव्य'],
  ['/villages','pin','Explore villages','गाँव खोजें'],
  ['/homestays','house','Homestays','होमस्टे'],
  ['/cab','car','Instant Cab','इंस्टेंट कैब'],
  ['/plan','map','Trip Planner','ट्रिप प्लानर'],
  ['/workspaces','desk','Workations','वर्केशन'],
  ['/our-office','globe','Our office','हमारा कार्यालय'],
 ];
 return <section className="stack">
  <div className="panel">
   <p className="eyebrow">{L('The Himalayan Horizon · CEO','द हिमालयन होराइज़न · CEO')}</p>
   <h1>{L('Website oversight','वेबसाइट निरीक्षण')}</h1>
   <p className="muted">{L('Open the actual public pages from this deployment in a new tab. Preview environments stay on preview; production stays on production.','इसी डिप्लॉयमेंट के सार्वजनिक पेज नए टैब में खोलें। प्रीव्यू प्रीव्यू पर और प्रोडक्शन प्रोडक्शन पर रहेगा।')}</p>
   <div className="actions"><a className="btn" href="/" target="_blank" rel="noopener noreferrer">{L('Open website','वेबसाइट खोलें')}<Icon name="arrow" size={16}/></a><Link className="btn btn-ghost" href="/ceo/approval-center">{L('Review change requests','बदलाव अनुरोध देखें')}</Link></div>
  </div>
  <div className="grid">
   {pages.map(([href,icon,en,hi])=><a className="card" key={href} href={href} target="_blank" rel="noopener noreferrer"><div className="card-body"><Icon name={icon} size={24}/><h2 className="card-title">{L(en,hi)}</h2><span className="card-meta">{L('Open public page ↗','सार्वजनिक पेज खोलें ↗')}</span></div></a>)}
  </div>
  <div className="panel"><h2>{L('Content approval workflow','कंटेंट मंज़ूरी प्रक्रिया')}</h2><p>{L('Co-Founder submits a change, CEO reviews it, and sensitive changes require Founder approval. Website oversight does not grant CMS editing or publishing permissions.','सह-संस्थापक बदलाव भेजता है, CEO समीक्षा करता है और संवेदनशील बदलाव के लिए संस्थापक की मंज़ूरी आवश्यक है। वेबसाइट निरीक्षण से CMS संपादन या प्रकाशन की अनुमति नहीं मिलती।')}</p><Link className="btn btn-ghost" href="/ceo/approval-center">{L('Open approval center','मंज़ूरी केंद्र खोलें')}</Link></div>
 </section>;
}
