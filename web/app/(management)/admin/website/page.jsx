import {requireAdmin} from '@/lib/admin';
import {getT} from '@/lib/i18n/server';
import {WebsiteAppearance} from '@/components/admin/WebsiteAppearance';
import {PublishedWebsitePreview} from '@/components/admin/PublishedWebsitePreview';
import '@/app/home-cms.css';
import {AdminWebsiteTools} from '@/components/admin/AdminWebsiteTools';
export default async function WebsiteControl(){
 const {db}=await requireAdmin('/admin/website');
 const {L,lang}=await getT();
 const {data,error}=await db.from('site_settings').select('value').eq('key','public_appearance').maybeSingle();
 return <><div className="ds-head"><div className="grow"><h1>{L('Website Control Center','वेबसाइट कंट्रोल सेंटर')}</h1><p className="muted">{L('Preview appearance and manage published content.','डिज़ाइन प्रीव्यू और प्रकाशित कंटेंट संभालें।')}</p></div></div>{error?<p role="alert">{L('Appearance settings could not be loaded.','डिज़ाइन सेटिंग लोड नहीं हुई।')}</p>:<WebsiteAppearance initial={data?.value?.preset} lang={lang}/>}<PublishedWebsitePreview/><AdminWebsiteTools L={L}/></>
}
