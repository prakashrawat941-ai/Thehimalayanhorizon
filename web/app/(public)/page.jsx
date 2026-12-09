import Link from 'next/link';
import { getT } from '@/lib/i18n/server';
import { getSession } from '@/lib/auth';
import { getHomeSections, getItineraries, getListings, getLocations, getSettings, getThemes, getNetworkDirectory, getRecentReviews } from '@/lib/data';
import { inr, listingSlug } from '@/lib/format';
import { TrustStrip, SamplePlan, TodayRides } from '@/components/home/Extras';
import { MonthlyDestinations } from '@/components/home/MonthlyDestinations';
import { ExploreMap } from '@/components/home/ExploreMap';
import { buildNetworkPoints } from '@/lib/home/network.mjs';
import { HomeReviews } from '@/components/home/Reviews';
import { HomepageContentProvider, HomepageStoryBar, HomepageCampaigns, HomepageEditorial, HomepageContacts } from '@/components/home/HomepageContent';
import { readHomepage } from '@/lib/cms/server';
import '@/app/home-cms.css';
import { CULTURE_CARDS,SERVICE_CARDS,uniqueSections } from '@/lib/cms/sections.mjs';
import { safeMedia,safeLink } from '@/lib/cms/homepage.mjs';
import { PHOTOS } from '@/lib/photos';
import { WhatsAppButton } from '@/components/home/WhatsAppButton';
import { monthlyRecommendations } from '@/lib/home/season';
import { getTodayRides } from '@/lib/home/rides';
import { Icon } from '@/components/Icon';
import { Cover } from '@/components/Cover';
import { Photo } from '@/components/Photo';
import { PhotoCredits } from '@/components/PhotoCredits';
import { HomeSearch } from '@/components/home/HomeSearch';
import { InstallTravelApp } from '@/components/home/InstallTravelApp';
import { PLACE_PHOTO, THEME_PHOTO } from '@/lib/photos';
import { Grid, ItineraryCard, ListingCard, PlaceCard } from '@/components/Blocks';
import { searchLabels } from '@/lib/searchLabels';
import '@/app/public-refresh.css';

// Old database links used "#/x"; the new site uses real paths.
const LEGACY_PATHS = { stays: '/homestays', tours: '/village-tours', explore: '/destinations', 'partner/join': '/partner/join', cabs: '/cab' };
function href(url, fallback) {
    if (!url)
        return fallback;
    if (url.startsWith('#/')) {
        const p = url.slice(2);
        return LEGACY_PATHS[p] ?? '/' + p;
    }
    return url;
}
function Head({ eyebrow, title, note, link, label }) {
    return (<div className="rf-head">
      <div>{eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}<h2>{title}</h2>{note ? <p className="muted">{note}</p> : null}</div>
      {link ? <Link className="rf-more" href={link}>{label}<Icon name="arrow" size={14}/></Link> : null}
    </div>);
}
// Photo tile: a CMS image, a bundled/licensed photo, or generated art when neither exists.
function Tile({ link, cms, photo, seed, title, sub, tag, lang, className = 'rf-tile' }) {
    return (<Link className={className} href={link}>
      {photo && !cms ? <Photo name={photo} lang={lang} alt=""/> : <Cover url={cms || null} seed={seed} className="rf-art"/>}
      {tag ? <span className="rf-tag">{tag}</span> : null}
      <span className="rf-tile-b"><b>{title}</b>{sub ? <span>{sub}</span> : null}</span>
    </Link>);
}
function Feature({ icon, title, sub }) {
    return <div className="rf-feat"><i><Icon name={icon} size={20}/></i><span><b>{title}</b><span>{sub}</span></span></div>;
}

export default async function Home() {
    const tr = await getT();
    const { t, pick, L, lang } = tr;
    const [sections, session, homepageContent] = await Promise.all([getHomeSections(), getSession(), readHomepage()]);
    const signedIn = !!session.user;
    const hiddenHome = sections.find((s) => s.kind === 'destinations')?.data?.hidden_location_ids || [];
    // Homepage extras: live, real data only; each block shows a clear empty state.
    const [locations, stays, itineraries, rides, settings, workspaces, tours, directory, reviews] = await Promise.all([getLocations(), getListings('homestay'), getItineraries(), getTodayRides(), getSettings(), getListings('workspace'), getListings('village_tour'), getNetworkDirectory(), getRecentReviews()]);
    const monthlyPlaces = monthlyRecommendations(locations.filter(l=>!hiddenHome.includes(l.id)));
    const mapPoints = buildNetworkPoints({locations, stays, workspaces, tours, rides: rides.rows, directory: directory.rows, pick, L, listingSlug});
    // Once the home_extras migration has run, the five extras are home_sections rows that the
    // Co-founder/Admin can show, hide, reorder and retitle. Before that they keep fixed places.
    const cmsExtras = settings.home_layout?.extras_in_cms === true;
    const managedLayout = settings.home_layout?.sections_v2 === true;
    const validHref=(v,fallback)=>v&&safeLink(v)?v:fallback;
    const media=(s,fallback,className)=>s.image_url&&safeMedia(s.image_url)?<Cover url={s.image_url} seed={fallback} className={className}/>:<Photo name={notePhoto(fallback)} lang={lang} className={className}/>;
    const used = new Set();
    const notePhoto = (n) => { if (n) used.add(n); return n; };
    const sTitle = (s) => pick(s, 'title');
    const sSub = (s) => pick(s, 'subtitle');
    const cta = (s, fb) => pick(s, 'cta_label') || fb || t('explore');
    const searchText = {
        search_label: L('Search', 'खोजें'), tab_stays: L('Stays', 'होमस्टे'), tab_cab: L('Cab', 'कैब'), tab_plan: L('Trip plan', 'ट्रिप प्लान'),
        where: L('Where to? Village, town…', 'कहाँ जाना है? गाँव, कस्बा…'), plan_where: L('Where do you want to go?', 'कहाँ घूमना है?'),
        from: L('From', 'कहाँ से'), to: L('To', 'कहाँ तक'), date: L('Date', 'तारीख़'),
        guests: L('Guests', 'मेहमान'), guest: L('guest', 'मेहमान'), guests_unit: L('guests', 'मेहमान'),
        seats: L('Seats', 'सीटें'), seat: L('seat', 'सीट'), seats_unit: L('seats', 'सीटें'),
        go_stays: L('Search stays', 'होमस्टे खोजें'), go_cab: L('Find rides', 'राइड खोजें'), go_plan: L('Plan my trip', 'मेरा ट्रिप प्लान करें'),
        err_route: L('Choose where you start and where you are going.', 'कहाँ से और कहाँ तक, दोनों चुनें।'),
    };
    const blocks = {
        hero: (s) => (<div key={s.id}>
        <section className="rf-hero">
          {s.data?.video_url && safeMedia(s.data.video_url) ? <>{s.image_url&&safeMedia(s.image_url)?<Cover url={s.image_url} seed="hero" eager className="rf-hero-img hc-hero-poster"/>:<Photo name={notePhoto('hero')} lang={lang} className="rf-hero-img hc-hero-poster"/>}<video className="rf-hero-img hc-hero-video" src={s.data.video_url} poster={s.image_url&&safeMedia(s.image_url)?s.image_url:PHOTOS.hero.src} muted loop autoPlay playsInline aria-hidden="true"/></> : s.image_url && safeMedia(s.image_url) ? <Cover url={s.image_url} seed="hero" eager className="rf-hero-img"/>
                : <Photo name={notePhoto('hero')} lang={lang} eager className="rf-hero-img"/>}
          <div className="wrap rf-hero-in">
            <p className="rf-brand-kicker">{(lang==='hi'?s.data?.eyebrow_hi:s.data?.eyebrow)||L('HIMALAYAN TRAVEL · UTTARAKHAND','हिमालय की यात्रा · उत्तराखंड')}</p>
            <p className="eyebrow">{t('tagline')}</p>
            <h1>{(lang==='hi'?s.data?.heading_hi:s.data?.heading)||L('Ghumo Pahad', 'घूमो पहाड़')}</h1>
            <p className="gp-home-byline">{(lang==='hi'?s.data?.byline_hi:s.data?.byline)||L('by The Himalayas Group', 'द हिमालयाज़ ग्रुप की ओर से')}</p>
            <p className="rf-hero-sub">{sSub(s) || L('Stay in a village, share a mountain ride, or take your work to the hills. Plan Uttarakhand your way.', 'गाँव में ठहरें, पहाड़ों में साझा कैब लें या पहाड़ से काम करें। अपनी यात्रा अपने तरीके से बनाएँ।')}</p>
            <div className="rf-hero-actions"><Link className="rf-hero-primary" href={validHref(s.cta_url,'/plan')}>{cta(s,L('Plan your journey','अपनी यात्रा बनाएं'))}<Icon name="arrow" size={18}/></Link><Link className="rf-hero-secondary" href={validHref(s.data?.secondary_url,'/destinations')}>{(lang==='hi'?s.data?.secondary_label_hi:s.data?.secondary_label)||L('Explore Uttarakhand','उत्तराखंड खोजें')}</Link></div>
          </div>
        </section>
        <div className="wrap" id="travel-search"><HomeSearch lang={lang} labels={searchLabels(tr)} text={searchText}/></div>
        {!cmsExtras ? <TrustStrip L={L}/> : null}
        {!managedLayout?<><Services tr={tr}/><HomepageCampaigns lang={lang}/><HomepageEditorial/></>:null}
      </div>),
        itineraries: (s) => (<section key={s.id} id="travel-packages" className="wrap rf-sec gp-home-packages" aria-labelledby="travel-packages-title">
          <div className="rf-head">
            <div><p className="eyebrow">{L('PLAN LESS, EXPLORE MORE', 'कम प्लानिंग, ज़्यादा सफ़र')}</p><h2 id="travel-packages-title">{sTitle(s)||L('Uttarakhand Travel Packages', 'उत्तराखंड यात्रा पैकेज')}</h2><p className="muted">{sSub(s)||L('Start with a curated itinerary and make it your own.', 'तैयार यात्रा प्लान चुनें और उसे अपने हिसाब से बदलें।')}</p></div>
            <Link className="rf-more" href="/itineraries">{L('View all trip plans', 'सभी यात्रा प्लान देखें')}</Link>
          </div>
          {itineraries.length ? <Grid>{itineraries.slice(0, 5).map((it) => <ItineraryCard key={it.id} it={it} tr={tr}/>)}</Grid> : <p className="rf-soft">{L('Packages are not listed yet. You can still build a trip in the planner.', 'पैकेज अभी उपलब्ध नहीं हैं। आप ट्रिप प्लानर में अपनी यात्रा बना सकते हैं।')} <Link href="/plan">{L('Open Trip Planner', 'ट्रिप प्लानर खोलें')}</Link></p>}
        </section>),
        stories: (s) => <HomepageStoryBar key={s.id} lang={lang} title={sTitle(s)||'Stories'}/>,
        services: (s) => <Services key={s.id} tr={tr} section={s}/>,
        campaigns: (s) => <HomepageCampaigns key={s.id} lang={lang} title={sTitle(s)||'Highlights'}/>,
        updates: (s) => <HomepageEditorial key={s.id} kind="update" title={sTitle(s)} note={sSub(s)}/>,
        features: (s) => <HomepageEditorial key={s.id} kind="feature" title={sTitle(s)} note={sSub(s)}/>,
        gallery: (s) => <HomepageEditorial key={s.id} kind="gallery" title={sTitle(s)} note={sSub(s)}/>,
        install: (s) => <div key={s.id} className="wrap"><InstallTravelApp lang={lang}/></div>,
        culture: (s) => <Culture key={s.id} tr={tr} section={s}/>,
        why: (s) => <WhyUs key={s.id} tr={tr} section={s}/>,
        season_guide: (s) => <Seasons key={s.id} tr={tr} section={s}/>,
        closing: (s) => <section key={s.id} className="wrap rf-sec"><div className="rf-closing">{media(s,'kumaon')}<div><p className="eyebrow">{t('cta_eyebrow')}</p><h2>{sTitle(s)||t('cta_h')}</h2><p>{sSub(s)||t('cta_text')}</p></div><Link className="btn btn-lg btn-light" href={validHref(s.cta_url,signedIn?'/plan':'/login?next=/plan')}>{cta(s,t('plan_your_trip'))}<Icon name="arrow" size={16}/></Link></div></section>,
        reviews: (s) => <HomeReviews key={s.id} title={sTitle(s)} note={sSub(s)} google={settings.google_reviews||{}} reviews={reviews.rows} unavailable={reviews.error} L={L} lang={lang} pick={pick}/>,
        themes: async (s) => {
            const list = await getThemes();
            if (!list.length) return null;
            return (<section className="wrap rf-sec" key={s.id}>
          <Head title={sTitle(s)} note={sSub(s)} link="/experiences" label={t('view_all')}/>
          <div className="rf-themes">
            {list.map((th) => <Tile key={th.id} className="rf-tile rf-theme" link={`/experiences/${th.slug}`} cms={th.image_url} photo={!th.image_url ? notePhoto(THEME_PHOTO[th.slug]) : null} seed={th.slug} lang={lang} title={pick(th, 'name')}/>)}
          </div>
        </section>);
        },
        destinations: async (s) => {
            const [list, themes] = await Promise.all([getLocations(), getThemes()]);
            const hasPhoto = (l) => (l.image_url || PLACE_PHOTO[l.slug] ? 1 : 0);
            const shown = list.filter((l) => l.kind === 'destination' && !hiddenHome.includes(l.id)).sort((a, b) => hasPhoto(b) - hasPhoto(a) || Number(b.is_featured) - Number(a.is_featured)).slice(0, 4);
            const themeName = (l) => { const th = themes.find((x) => x.slug === l.theme_slugs?.[0]); return th ? pick(th, 'name') : null; };
            return (<section className="wrap rf-sec" key={s.id}>
          <Head eyebrow={t('places_eyebrow')} title={sTitle(s)} note={sSub(s)||t('places_note')} link="/destinations" label={t('view_all')}/>
          {shown.length ? <div className="rf-places">
            {shown.map((l) => <Tile key={l.id} link={`/destinations/${l.slug}`} cms={l.image_url} photo={l.image_url ? null : notePhoto(PLACE_PHOTO[l.slug])} seed={l.slug} lang={lang} title={pick(l, 'name')} sub={pick(l, 'summary')} tag={themeName(l)}/>)}
          </div> : <p className="rf-soft">{L('Places are being added. Check back soon.', 'जगहें जोड़ी जा रही हैं। जल्द देखिए।')}</p>}
        </section>);
        },
        villages: async (s) => {
            const vs = (await getLocations()).filter((l) => l.kind === 'village' && !hiddenHome.includes(l.id)).slice(0, 6);
            return (<section className="rf-band" key={s.id}>
          <div className="wrap rf-split">
            <div>
              <p className="eyebrow">{sTitle(s)}</p>
              <h2>{s.data?.heading||( <>{t('stay_h1')}<br /><em>{t('stay_h2')}</em></> )}</h2>
              <p className="lead">{sSub(s) || t('stay_text')}</p>
              <div className="rf-feats">
                <Feature icon="house" title={t('f_homestay')} sub={t('f_homestay_sub')}/>
                <Feature icon="wifi" title={t('f_internet')} sub={t('f_internet_sub')}/>
                <Feature icon="leaf" title={t('f_food')} sub={t('f_food_sub')}/>
                <Feature icon="people" title={t('f_meaning')} sub={t('f_meaning_sub')}/>
              </div>
              <Link className="btn" href="/villages">{cta(s, t('nav_villages'))}<Icon name="arrow" size={16}/></Link>
            </div>
            <div className="rf-split-img">{media(s,'village')}</div>
          </div>
          {vs.length ? <div className="wrap"><div className="rf-scroll">{vs.map((l) => <PlaceCard key={l.id} l={l} tr={tr}/>)}</div></div> : null}
        </section>);
        },
        stays: (s) => listingBlock(s, 'homestay', '/homestays'),
        workspaces: async (s) => {
            const list = await getListings('workspace', { limit: 3 });
            return (<section className="wrap rf-sec" key={s.id}>
          <div className="rf-split">
            <div className="rf-split-img">{media(s,'workBalcony')}</div>
            <div>
              <p className="eyebrow">{t('work_eyebrow')}</p>
              <h2>{sTitle(s)||L('Work from the Mountains', 'पहाड़ों से काम करें')}</h2>
              <p className="lead">{sSub(s) || t('work_text')}</p>
              <div className="rf-feats">
                <Feature icon="wifi" title={t('w_wifi')} sub={t('w_wifi_sub')}/>
                <Feature icon="desk" title={t('w_desk')} sub={t('w_desk_sub')}/>
                <Feature icon="leaf" title={t('w_calm')} sub={t('w_calm_sub')}/>
              </div>
              <Link className="btn btn-ghost" href="/workspaces">{L('Explore workation stays', 'वर्केशन स्टे देखें')}</Link>
            </div>
          </div>
          {list.length ? <div className="mt"><Grid>{list.map((x) => <ListingCard key={x.id} kind="workspace" x={x} tr={tr}/>)}</Grid></div> : null}
        </section>);
        },
        cabs: (s) => (<section className="wrap rf-sec" key={s.id}>
        <div className="rf-cab">
          <div>
            <p className="eyebrow">{t('nav_cab')}</p><h2>{sTitle(s)}</h2>{sSub(s) ? <p>{sSub(s)}</p> : null}
            <ol>
              <li>{L('Drivers publish a ride with route, vehicle and seats', 'ड्राइवर अपने रूट, गाड़ी और सीटों के साथ राइड डालते हैं')}</li>
              <li>{L('You pick your route, date and exact seat', 'आप रूट, तारीख़ और अपनी सीट चुनते हैं')}</li>
              <li>{L('Pay your share to the driver directly', 'अपने हिस्से का किराया सीधे ड्राइवर को दें')}</li>
            </ol>
            <Link className="btn btn-light" href={href(s.cta_url, '/cab')}>{cta(s, t('cabs'))}<Icon name="arrow" size={16}/></Link>
          </div>
          <div className="rf-cab-seats" aria-hidden="true"><i/><i className="gap"/><i className="drv"/><i className="sel"/><i/><i className="sel"/><i/><i className="gap"/><i/></div>
        </div>
      </section>),
        partner_cta: (s) => (<section className="wrap rf-sec" key={s.id}>
        <div className="rf-partner">
          <div><h2>{sTitle(s)}</h2>{sSub(s) ? <p>{sSub(s)}</p> : null}</div>
          <Link className="btn btn-lg" href={href(s.cta_url, '/partner/join')}>{cta(s, t('become_partner'))}</Link>
        </div>
      </section>),
        text: (s) => (<section className="wrap rf-sec" key={s.id}>
        <Head title={sTitle(s)}/>
        <p className="prose">{sSub(s)}</p>
        {s.cta_url ? <Link className="rf-more" href={href(s.cta_url, '/')}>{cta(s)}<Icon name="arrow" size={14}/></Link> : null}
      </section>),
    };
    async function listingBlock(s, kind, route) {
        const list = await getListings(kind, { limit: 6 });
        return (<section className="wrap rf-sec" key={s.id}>
        <Head title={sTitle(s)} note={sSub(s)} link={route} label={cta(s)}/>
        {list.length ? <Grid>{list.map((x) => <ListingCard key={x.id} kind={kind} x={x} tr={tr}/>)}</Grid>
                : <p className="rf-soft">{t('no_listings')} <Link href="/partner/join">{t('become_partner')}</Link></p>}
      </section>);
    }

    // Homepage extras as blocks (CMS mode) — titles and subtitles come from the section row when set.
    const extraBlocks = {
        trust: (s) => <TrustStrip key={s.id} L={L} title={sTitle(s)} note={sSub(s)}/>,
        season: (s) => <MonthlyDestinations key={s.id} months={monthlyPlaces} title={sTitle(s)} note={sSub(s)} L={L} lang={lang} pick={pick}/>,
        map: (s) => (<section className="wrap rf-sec gp-network" key={s.id} id="our-network">
        <Head eyebrow={L('Our network', 'हमारा नेटवर्क')} title={sTitle(s)||L('Explore our network on the map', 'नक्शे पर हमारा नेटवर्क देखें')} note={sSub(s)||L('Published travel services, approved offices and verified partner areas. Select a pin for details.', 'प्रकाशित यात्रा सेवाएँ, स्वीकृत कार्यालय और सत्यापित पार्टनर क्षेत्र। जानकारी के लिए पिन चुनें।')}/>
        <ExploreMap points={mapPoints} directoryError={directory.error} lang={lang}/>
        <HomepageContacts/>
      </section>),
        sample_plan: (s) => <SamplePlan key={s.id} it={itineraries[0] || null} L={L} pick={pick} lang={lang} eyebrow={sTitle(s)} note={sSub(s)}/>,
        today_rides: (s) => <TodayRides key={s.id} rides={rides} L={L} lang={lang} pick={pick} inr={inr} title={sTitle(s)} note={sSub(s)}/>,
    };
    if (cmsExtras) Object.assign(blocks, extraBlocks);
    const rendered = await Promise.all(uniqueSections(sections).map(async (s) => (blocks[s.kind] ? blocks[s.kind](s) : null)));
    const contact = settings.contact || {};
    const hasHero = sections.some((s) => s.kind === 'hero');
    ['thali', 'aipan', 'doli', 'bells', 'aipanPlate', 'walk', 'spring', 'summer', 'monsoon', 'autumn', 'winter', 'kumaon'].forEach(notePhoto);
    return (<HomepageContentProvider initial={homepageContent.rows} initialLayoutVersion={homepageContent.layoutVersion}><div className="home rf-home gp-home">{!managedLayout?<HomepageStoryBar lang={lang}/>:null}
      <style>{`
        .gp-home .gp-home-byline{margin:0 0 12px;color:#fff;font-weight:650;font-size:clamp(1rem,2.5vw,1.25rem)}
        .gp-home .rf-hero h1{font-size:clamp(2.6rem,10vw,6.2rem)}
        .gp-home .rf-svc a:last-child{grid-column:1/-1}
        .gp-home .gp-home-packages,#travel-search{scroll-margin-top:100px}
        .gp-home .gp-home-culture{display:flex;align-items:center;gap:11px;color:#9f351f;margin-bottom:20px}
        .gp-home .gp-home-culture::before,.gp-home .gp-home-culture::after{content:'';width:42px;border-top:1px solid currentColor}
        .gp-home .gp-home-culture span{width:7px;height:7px;border:1px solid currentColor;transform:rotate(45deg)}
        .gp-home .gp-home-culture span:nth-child(2){width:12px;height:12px;background:#f6e5df}
        @media(min-width:900px){.gp-home .rf-svc{grid-template-columns:repeat(5,minmax(0,1fr))}.gp-home .rf-svc a:last-child{grid-column:auto}}
      `}</style>
      {!managedLayout && !hasHero ? blocks.hero({ id: 'fallback-hero', title: '', title_hi: '' }) : null}
      {rendered}
      {!managedLayout && cmsExtras && !sections.some(s=>s.kind==='season') ? extraBlocks.season({id:'required-monthly',kind:'season'}) : null}
      {!cmsExtras ? ['season', 'map', 'sample_plan', 'today_rides'].map((k) => extraBlocks[k]({ id: `fixed-${k}`, kind: k })) : null}
      {!managedLayout? <>{['install','culture','why','season_guide','closing','reviews'].map(kind=>blocks[kind]({id:'legacy-'+kind,kind}))}</>:null}
      <PhotoCredits names={[...new Set([...used,...Object.keys(PHOTOS).filter(k=>homepageContent.rows.some(r=>r.media_url===PHOTOS[k].src))])]} L={L}/>
      <WhatsAppButton number={contact.whatsapp} labels={{ button: 'WhatsApp', title: L('Chat with us', 'हमसे बात करें'), sub: L('Opens WhatsApp with a message ready.', 'WhatsApp में तैयार मैसेज के साथ खुलेगा।') }}
        messages={[L('Hi! I want to plan a trip.', 'नमस्ते! मुझे ट्रिप प्लान करनी है।'), L('Hi! I want to book a homestay.', 'नमस्ते! मुझे होमस्टे बुक करना है।'), L('Hi! I need help with a cab booking.', 'नमस्ते! कैब बुकिंग में मदद चाहिए।'), L('Hi! I want to list my homestay.', 'नमस्ते! मुझे अपना होमस्टे लिस्ट करना है।')]}/>
    </div></HomepageContentProvider>);
}
function Services({tr,section={}}){
 const {L,lang}=tr;const cards=Array.isArray(section.data?.cards)?section.data.cards:SERVICE_CARDS;
 return <nav className="wrap rf-svc" aria-label={section.title||L('Services','सेवाएँ')}>{cards.map((c,i)=><Link key={i} href={c.href&&safeLink(c.href)?c.href:'/destinations'}><i className={'rf-tone-'+(['blue','green','amber','violet'].includes(c.tone)?c.tone:'blue')}>{c.image_url&&safeMedia(c.image_url)?<img src={c.image_url} alt="" width="28" height="28"/>:<Icon name={c.icon||'mountain'} size={26}/>}</i>{(lang==='hi'?c.title_hi:c.title)||c.title}</Link>)}</nav>
}
function Culture({tr,section={}}){
 const {t,L,lang}=tr;const cards=Array.isArray(section.data?.cards)?section.data.cards:CULTURE_CARDS;
 return <section className="wrap rf-sec"><div className="gp-home-culture" aria-hidden="true"><span/><span/><span/></div><Head eyebrow={t('culture_eyebrow')} title={(lang==='hi'?section.title_hi:section.title)||L('Aipan & Life in the Pahad','ऐपण और पहाड़ का जीवन')} note={(lang==='hi'?section.subtitle_hi:section.subtitle)||L('Kumaoni folk art, local food and the traditions that make a village feel like home.','कुमाऊँ की लोक कला, पहाड़ी खाने और गाँव की परंपराओं को करीब से जानें।')} link={section.cta_url&&safeLink(section.cta_url)?section.cta_url:'/village-tours'} label={(lang==='hi'?section.cta_label_hi:section.cta_label)||t('culture_btn')}/><div className="rf-culture">{cards.map((c,i)=><Tile key={i} link={c.href&&safeLink(c.href)?c.href:'/village-tours'} cms={c.image_url&&safeMedia(c.image_url)?c.image_url:null} photo={c.photo&&Object.hasOwn(PHOTOS,c.photo)?c.photo:null} seed={'culture-'+i} lang={lang} title={(lang==='hi'?c.title_hi:c.title)||c.title} sub={(lang==='hi'?c.subtitle_hi:c.subtitle)||c.subtitle}/>)}</div></section>;
}
function WhyUs({ tr, section={} }) {
    const { t } = tr;
    const item = (ic, title, sub) => (<div key={ic}><i><Icon name={ic} size={22}/></i><b>{title}</b><span>{sub}</span></div>);
    return (<section className="wrap rf-sec">
      <Head eyebrow={t('why_eyebrow')} title={section.title||<>{t('why_h1')} <span className="green">{t('why_h2')}</span></>} note={section.subtitle}/>
      <div className="rf-why">
        {item('mountain', t('y_trust'), t('y_trust_sub'))}{item('leaf', t('y_resp'), t('y_resp_sub'))}
        {item('people', t('y_cur'), t('y_cur_sub'))}{item('shield', t('y_safe'), t('y_safe_sub'))}
      </div>
    </section>);
}
function Seasons({ tr, section={} }) {
    const { t, L, lang } = tr;
    const subs = { spring: L('Fresh pine forests', 'चीड़ के ताज़ा जंगल'), monsoon: L('Valley of Flowers', 'फूलों की घाटी') };
    const s = (key, photo) => (<Link className="rf-season" href="/destinations" key={key}>
      <Photo name={photo} lang={lang} alt=""/>
      <span><b>{t(key)}</b>{subs[photo] || t(`${key}_sub`)}</span>
    </Link>);
    return (<section className="wrap rf-sec">
      <p className="eyebrow">{section.title||t('seasons_eyebrow')}</p>{section.subtitle?<p>{section.subtitle}</p>:null}
      <div className="rf-seasons">
        {s('s_spring', 'spring')}{s('s_summer', 'summer')}{s('s_monsoon', 'monsoon')}{s('s_autumn', 'autumn')}{s('s_winter', 'winter')}
      </div>
    </section>);
}
