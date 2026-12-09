
import Link from 'next/link';
import { getT } from '@/lib/i18n/server';

import { CrudTable } from '@/components/admin/CrudTable';
import { DashError } from '@/components/dash/DashStates';

const REGIONS = [['Garhwal', 'Garhwal'], ['Kumaon', 'Kumaon'], ['Both', 'Both']];

export async function CmsEditor({ searchParams, db, user, previewOnly = false, base='/admin/cms' }) {
  const sp = await searchParams;

  const tr = await getT();
  const { L, lang } = tr;
  const T = {
    home_sections: { label: L('Home sections', 'होम सेक्शन'), order: 'position', title: 'kind', sub: ['title', 'position'], defaults: { kind: 'text', enabled: true, position: 99 },
      fields: [
        { name: 'kind', label: L('Section type', 'सेक्शन का प्रकार'), type: 'select', options: [...['hero', 'themes', 'destinations', 'villages', 'itineraries', 'stays', 'workspaces', 'cabs', 'partner_cta', 'text'].map((k) => [k, k]),
          ['trust', L('trust — promises strip', 'trust — भरोसे की पट्टी')], ['season', L('season — current month + next three', 'season — इस महीने और अगले तीन')], ['map', L('map — explore on the map', 'map — नक्शे पर देखें')],
          ['sample_plan', L('sample_plan — sample trip plan', 'sample_plan — नमूना ट्रिप प्लान')], ['today_rides', L('today_rides — shared rides today', 'today_rides — आज की शेयर राइड')]], required: true,
          hint: L('trust, season, map, sample_plan and today_rides fill themselves from live data; set only order, show/hide and an optional title/subtitle.', 'trust, season, map, sample_plan और today_rides लाइव डेटा से अपने आप भरते हैं; सिर्फ़ क्रम, दिखाना/छिपाना और चाहें तो शीर्षक/उपशीर्षक भरें।') },
        { name: 'position', label: L('Order', 'क्रम'), type: 'number' }, { name: 'enabled', label: L('Show on home page', 'होम पेज पर दिखाएँ'), type: 'bool' },
        { name: 'title', label: L('Title (English)', 'शीर्षक (अंग्रेज़ी)'), keepEmpty: true }, { name: 'title_hi', label: L('Title (Hindi)', 'शीर्षक (हिंदी)'), keepEmpty: true },
        { name: 'subtitle', label: L('Subtitle (English)', 'उपशीर्षक (अंग्रेज़ी)'), type: 'textarea', keepEmpty: true }, { name: 'subtitle_hi', label: L('Subtitle (Hindi)', 'उपशीर्षक (हिंदी)'), type: 'textarea', keepEmpty: true },
        { name: 'image_url', label: L('Image', 'फ़ोटो'), type: 'image' }, { name: 'cta_label', label: L('Button text', 'बटन का टेक्स्ट'), keepEmpty: true }, { name: 'cta_label_hi', label: L('Button text (Hindi)', 'बटन (हिंदी)'), keepEmpty: true },
        { name: 'cta_url', label: L('Button link (e.g. /villages)', 'बटन लिंक (जैसे /villages)'), keepEmpty: true },
      ] },
    locations: { label: L('Places / destinations', 'जगहें'), order: 'position', title: 'name', sub: ['kind', 'district', 'region'], defaults: { kind: 'destination', region: 'Kumaon', is_published: false, position: 99 },
      fields: [
        { name: 'name', label: L('Name', 'नाम'), required: true }, { name: 'name_hi', label: L('Name (Hindi)', 'नाम (हिंदी)') }, { name: 'slug', label: 'Slug (URL)', required: true, hint: 'e.g. munsiyari' },
        { name: 'kind', label: L('Type', 'प्रकार'), type: 'select', options: [['destination', 'Destination'], ['village', 'Village'], ['town', 'Town'], ['transport_hub', 'Transport hub']] },
        { name: 'region', label: L('Region', 'क्षेत्र'), type: 'select', options: REGIONS }, { name: 'district', label: L('District', 'ज़िला') },
        { name: 'summary', label: L('Summary', 'परिचय'), type: 'textarea' }, { name: 'summary_hi', label: L('Summary (Hindi)', 'परिचय (हिंदी)'), type: 'textarea' },
        { name: 'description', label: L('Description', 'विवरण'), type: 'textarea' }, { name: 'best_season', label: L('Best season', 'सबसे अच्छा मौसम') },
        { name: 'how_to_reach', label: L('How to reach', 'कैसे पहुँचें'), type: 'textarea' }, { name: 'image_url', label: L('Cover photo', 'कवर फ़ोटो'), type: 'image' },
        { name: 'gallery', label: L('More photo URLs (comma separated)', 'और फ़ोटो URL (कॉमा से अलग)'), type: 'list', wide: true },
        { name: 'lat', label: 'Latitude', type: 'number' }, { name: 'lng', label: 'Longitude', type: 'number' },
        { name: 'theme_slugs', label: L('Themes (slugs, comma separated)', 'थीम (स्लग, कॉमा से अलग)'), type: 'list' },
        { name: 'position', label: L('Order', 'क्रम'), type: 'number' }, { name: 'is_cab_point', label: L('Cab pickup point', 'कैब पिकअप पॉइंट'), type: 'bool' },
        { name: 'is_featured', label: L('Featured', 'ख़ास'), type: 'bool' }, { name: 'is_published', label: L('Published', 'प्रकाशित'), type: 'bool' },
      ] },
    themes: { label: L('Themes / experiences', 'थीम / अनुभव'), order: 'position', title: 'name', sub: ['slug', 'icon'], defaults: { is_published: false, position: 99, icon: '⛰️' },
      fields: [
        { name: 'name', label: L('Name', 'नाम'), required: true }, { name: 'name_hi', label: L('Name (Hindi)', 'नाम (हिंदी)') }, { name: 'slug', label: 'Slug', required: true },
        { name: 'icon', label: L('Icon (emoji)', 'आइकन (इमोजी)') }, { name: 'summary', label: L('Summary', 'परिचय'), type: 'textarea' }, { name: 'summary_hi', label: L('Summary (Hindi)', 'परिचय (हिंदी)'), type: 'textarea' },
        { name: 'image_url', label: L('Photo', 'फ़ोटो'), type: 'image' }, { name: 'position', label: L('Order', 'क्रम'), type: 'number' }, { name: 'is_published', label: L('Published', 'प्रकाशित'), type: 'bool' },
      ] },
    itineraries: { label: L('Itineraries', 'तैयार प्लान'), order: 'position', title: 'title', sub: ['days_count', 'region'], defaults: { region: 'Kumaon', difficulty: 'easy', days_count: 3, is_published: false, position: 99, days: [] },
      fields: [
        { name: 'title', label: L('Title', 'शीर्षक'), required: true }, { name: 'title_hi', label: L('Title (Hindi)', 'शीर्षक (हिंदी)') }, { name: 'slug', label: 'Slug', required: true },
        { name: 'region', label: L('Region', 'क्षेत्र'), type: 'select', options: REGIONS }, { name: 'days_count', label: L('Days', 'दिन'), type: 'number', required: true },
        { name: 'difficulty', label: L('Difficulty', 'कठिनाई'), type: 'select', options: [['easy', 'Easy'], ['moderate', 'Moderate'], ['challenging', 'Challenging']] },
        { name: 'budget_min', label: L('Budget from (₹, approx.)', 'बजट से (₹, लगभग)'), type: 'number' }, { name: 'budget_max', label: L('Budget to (₹, approx.)', 'बजट तक (₹, लगभग)'), type: 'number' },
        { name: 'best_season', label: L('Best season', 'सबसे अच्छा मौसम') }, { name: 'theme_slugs', label: L('Themes (slugs)', 'थीम (स्लग)'), type: 'list' },
        { name: 'summary', label: L('Summary', 'परिचय'), type: 'textarea' }, { name: 'summary_hi', label: L('Summary (Hindi)', 'परिचय (हिंदी)'), type: 'textarea' },
        { name: 'image_url', label: L('Photo', 'फ़ोटो'), type: 'image' },
        { name: 'days', label: L('Days (JSON list)', 'दिन (JSON सूची)'), type: 'json', empty: [], hint: '[{"day":1,"title":"…","title_hi":"…","plan":"…","plan_hi":"…","location":"slug"}]' },
        { name: 'position', label: L('Order', 'क्रम'), type: 'number' }, { name: 'is_featured', label: L('Featured', 'ख़ास'), type: 'bool' }, { name: 'is_published', label: L('Published', 'प्रकाशित'), type: 'bool' },
      ] },
  };
  if (base.startsWith('/co-founder')) delete T.locations; // location provenance is recorded by the dedicated review flow
  const key = T[sp.t] ? sp.t : 'home_sections';
  const cfg = T[key];
  // Optional text columns use empty strings, not NULL, per existing schema.
  const nonNullText = new Set(['name_hi','title_hi','district','summary','summary_hi','description','best_season','how_to_reach','icon','subtitle','subtitle_hi','title','cta_label','cta_label_hi','cta_url']);
  cfg.fields = cfg.fields.map(f=>({...f, ...(nonNullText.has(f.name)?{keepEmpty:true}:{}), ...(key==='locations' && f.name==='best_season'?{hint:'Use month names, e.g. March, April, May. These drive rolling monthly suggestions.'}:{}), ...(f.name==='position'||f.name==='budget_min'||f.name==='budget_max'?{numberDefault:0}:{}), ...(f.name==='days'?{empty:[]}:{}), ...(f.name==='region'||f.name==='kind'||f.name==='difficulty'?{required:true}:{})}));
  if(key==='themes') cfg.fields.push({name:'color',label:L('Theme colour (hex)','थीम रंग'),keepEmpty:true});
  if(key==='themes') cfg.defaults.color='#075985';
  const result = await db.from(key).select('*').order(cfg.order);
  if (result.error) return <DashError title={L('Content unavailable', 'कंटेंट उपलब्ध नहीं')} text={result.error.message} retry={L('Retry', 'फिर कोशिश करें')} />;
  const data = result.data || [];
  return (
    <>
      <div className="ds-head"><div className="grow"><h1>{L('Content (CMS)', 'कंटेंट (CMS)')}</h1>
        <p className="muted">{previewOnly ? L('Founder preview: try location matching. Changes are not saved.', 'Founder प्रीव्यू: जगह खोजकर देखें। बदलाव सेव नहीं होंगे।') : L('Changes show on the website straight away. Never add made-up reviews, prices or contact details.', 'बदलाव वेबसाइट पर तुरंत दिखते हैं। कभी भी नकली रिव्यू, दाम या संपर्क न डालें।')}</p></div></div>
      <div className="seg-tabs">{Object.entries(T).map(([k, c]) => <Link key={k} className={k === key ? 'on' : ''} href={`${base}?t=${k}`}>{c.label}</Link>)}{base.startsWith('/admin') && <Link href="/admin/cms?t=locations&new=1">{L('Onboard location','नई जगह जोड़ें')}</Link>}{base.startsWith('/admin') && <Link href="/admin/settings">{L('Pages, FAQ & settings', 'पेज, FAQ और सेटिंग')}</Link>}{base.startsWith('/co-founder') && <Link href="/co-founder/locations">{L('Add location', 'लोकेशन जोड़ें')}</Link>}</div>
      <CrudTable previewOnly={previewOnly} autoNew={base==='/admin/cms' && sp.new==='1'} key={key+':'+(sp.new||'')} lang={lang} table={key} rows={data} fields={cfg.fields} titleField={cfg.title} subField={cfg.sub} defaults={cfg.defaults} userId={user.id} />
    </>
  );
}
