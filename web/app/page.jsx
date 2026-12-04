import Link from 'next/link';
import { getT } from '@/lib/i18n/server';
import { getSession } from '@/lib/auth';
import { getHomeSections, getListings, getLocations, getRecentReviews, getSettings, getThemes } from '@/lib/data';
import { inr, listingSlug } from '@/lib/format';
import { ExploreMap } from '@/components/home/ExploreMap';
import { WhatsAppButton } from '@/components/home/WhatsAppButton';
import { Stories } from '@/components/home/Stories';
import { PromoBanner } from '@/components/home/PromoBanner';
import { HomeReviews } from '@/components/home/Reviews';
import { MonthPicker } from '@/components/home/MonthPicker';
import { ContactForm } from '@/app/contact/ContactForm';
import { istMonth, goodIn } from '@/lib/home/season';
import { Icon } from '@/components/Icon';
import { Cover } from '@/components/Cover';
import { Photo } from '@/components/Photo';
import { PhotoCredits } from '@/components/PhotoCredits';
import { HomeSearch } from '@/components/home/HomeSearch';
import { PLACE_PHOTO, THEME_PHOTO } from '@/lib/photos';
import { Grid, ListingCard } from '@/components/Blocks';
import { searchLabels } from '@/lib/searchLabels';
import './public-refresh.css';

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
    const [sections, session] = await Promise.all([getHomeSections(), getSession()]);
    const signedIn = !!session.user;
    // Homepage extras: live, real data only; each block shows a clear empty state.
    const [locations, stays, settings, reviews] = await Promise.all([getLocations(), getListings('homestay'), getSettings(), getRecentReviews()]);
    const month = istMonth();
    const locById = new Map(locations.map((l) => [l.id, l]));
    const mapPoints = [
        ...locations.filter((l) => l.lat != null && l.lng != null && l.kind !== 'transport_hub').map((l) => ({ id: `l-${l.id}`, kind: l.kind === 'village' ? 'village' : 'place', name: pick(l, 'name'),
            sub: [l.district, pick(l, 'summary')].filter(Boolean).join(' · ').slice(0, 140), lat: l.lat, lng: l.lng, href: `/destinations/${l.slug}`, plan: `/plan?place=${encodeURIComponent(l.slug)}` })),
        ...stays.map((h) => { const l = locById.get(h.location_id); return l && l.lat != null && l.lng != null ? { id: `h-${h.id}`, kind: 'stay', name: h.name, sub: L(`Near ${pick(l, 'name')}`, `${pick(l, 'name')} के पास`) + (h.price_per_night ? ` · ${inr(h.price_per_night)} / ${L('night', 'रात')}` : ''),
            lat: l.lat, lng: l.lng, href: `/homestays/${listingSlug(h.name || 'stay', h.id)}`, plan: null } : null; }).filter(Boolean),
    ];
    // Our own office, shown as a star when an admin has entered its coordinates (Admin → Settings → Contact).
    const contactInfo = settings.contact || {};
    const officeLat = Number(contactInfo.office_lat), officeLng = Number(contactInfo.office_lng);
    if (Number.isFinite(officeLat) && Number.isFinite(officeLng) && officeLat !== 0 && officeLng !== 0) {
        mapPoints.unshift({ id: 'office', kind: 'office', name: L('Our office — Ghumo Pahad', 'हमारा ऑफ़िस — घूमो पहाड़'),
            sub: [contactInfo.address, L('Trip help desk, local guides, bookings and partner onboarding', 'ट्रिप हेल्प डेस्क, स्थानीय गाइड, बुकिंग और पार्टनर ऑनबोर्डिंग')].filter(Boolean).join(' · '),
            lat: officeLat, lng: officeLng, href: '/our-office', plan: null });
    }
    const used = new Set();
    const notePhoto = (n) => { if (n) used.add(n); return n; };
    const sTitle = (s) => pick(s, 'title');
    const sSub = (s) => pick(s, 'subtitle');
    const searchText = {
        search_label: L('Search', 'खोजें'), tab_stays: L('Stays', 'होमस्टे'), tab_cab: L('Cab', 'कैब'), tab_plan: L('Trip plan', 'ट्रिप प्लान'),
        where: L('Where to? Village, town…', 'कहाँ जाना है? गाँव, कस्बा…'), plan_where: L('Where do you want to go?', 'कहाँ घूमना है?'),
        from: L('From', 'कहाँ से'), to: L('To', 'कहाँ तक'), date: L('Date', 'तारीख़'),
        guests: L('Guests', 'मेहमान'), guest: L('guest', 'मेहमान'), guests_unit: L('guests', 'मेहमान'),
        seats: L('Seats', 'सीटें'), seat: L('seat', 'सीट'), seats_unit: L('seats', 'सीटें'),
        go_stays: L('Search stays', 'होमस्टे खोजें'), go_cab: L('Find rides', 'राइड खोजें'), go_plan: L('Plan my trip', 'मेरा ट्रिप प्लान करें'),
        err_route: L('Choose where you start and where you are going.', 'कहाँ से और कहाँ तक, दोनों चुनें।'),
    };
    const placeHref = (slug) => (locations.some((l) => l.slug === slug) ? `/destinations/${slug}` : '/destinations');
    const storyItems = [
        { id: 'munsiyari', photo: 'munsiyari', label: L('Munsiyari', 'मुनस्यारी'), tag: L('Destination', 'जगह'), title: L('Wake up to Panchachuli.', 'पंचाचूली के सामने सुबह।'),
            text: L('Snow peaks, village trails and homestays at the edge of Kumaon.', 'बर्फ़ीली चोटियाँ, गाँव की पगडंडियाँ और कुमाऊँ के छोर पर होमस्टे।'), cta: L('Explore Munsiyari', 'मुनस्यारी देखें'), href: placeHref('munsiyari') },
        { id: 'village', photo: 'village', label: L('Homestays', 'होमस्टे'), tag: L('Stay local', 'स्थानीय ठहराव'), title: L('Stay with pahadi families.', 'पहाड़ी परिवारों के साथ ठहरें।'),
            text: L('Home-cooked food and real village life. Your booking request goes to the host, who confirms it.', 'घर का खाना और असली गाँव की ज़िंदगी। आपका बुकिंग अनुरोध होस्ट के पास जाता है, वही पक्का करते हैं।'), cta: L('Find a homestay', 'होमस्टे खोजें'), href: '/homestays' },
        { id: 'cab', photo: 'kumaon', label: L('Instant Cab', 'इंस्टेंट कैब'), tag: L('Ride', 'राइड'), title: L('A seat on every mountain road.', 'हर पहाड़ी सड़क पर एक सीट।'),
            text: L('Drivers publish rides with route, vehicle and seats. Pick your exact seat and pay your share to the driver.', 'ड्राइवर रूट, गाड़ी और सीटों के साथ राइड डालते हैं। अपनी सीट चुनें और अपना हिस्सा ड्राइवर को दें।'), cta: L('Find a ride', 'राइड खोजें'), href: '/cab' },
        { id: 'almora', photo: 'almora', label: L('Almora', 'अल्मोड़ा'), tag: L('Culture', 'संस्कृति'), title: L('Old lanes of Almora.', 'अल्मोड़ा की पुरानी गलियाँ।'),
            text: L('Temples, bazaars and Kumaoni heritage on foot.', 'मंदिर, बाज़ार और कुमाऊँनी विरासत, पैदल।'), cta: L('Explore Almora', 'अल्मोड़ा देखें'), href: placeHref('almora') },
        { id: 'food', photo: 'thali', label: L('Pahadi food', 'पहाड़ी खाना'), tag: L('Taste', 'स्वाद'), title: L('Mandua roti, bhatt and local greens.', 'मंडुए की रोटी, भट्ट और पहाड़ी साग।'),
            text: L('Eat what village kitchens cook every day.', 'वही खाइए जो गाँव की रसोई रोज़ बनाती है।'), cta: L('See village tours', 'गाँव की सैर देखें'), href: '/village-tours' },
        { id: 'work', photo: 'workBalcony', label: L('Workation', 'वर्केशन'), tag: L('Work', 'काम'), title: L('Your desk, with a view.', 'आपकी डेस्क, नज़ारे के साथ।'),
            text: L('Mountain workspaces with internet, power backup and quiet rooms.', 'इंटरनेट, पावर बैकअप और शांत कमरों वाले पहाड़ी वर्कस्पेस।'), cta: L('Find a workspace', 'वर्कस्पेस खोजें'), href: '/workspaces' },
        { id: 'aipan', photo: 'aipan', label: L('Aipan art', 'ऐपण'), tag: L('Craft', 'कला'), title: L('Kumaon’s red-and-white folk art.', 'कुमाऊँ की लाल-सफ़ेद लोक कला।'),
            text: L('Meet the artists on a village walk.', 'गाँव की सैर में कलाकारों से मिलिए।'), cta: L('See village tours', 'गाँव की सैर देखें'), href: '/village-tours' },
        { id: 'jageshwar', photo: 'jageshwar', label: L('Jageshwar', 'जागेश्वर'), tag: L('Temples', 'मंदिर'), title: L('Stone temples in a deodar forest.', 'देवदार के जंगल में पत्थर के मंदिर।'),
            text: L('One of Kumaon’s oldest temple towns.', 'कुमाऊँ के सबसे पुराने मंदिर-नगरों में से एक।'), cta: L('Explore Jageshwar', 'जागेश्वर देखें'), href: placeHref('jageshwar') },
        { id: 'partner', photo: 'walk', label: L('Partners', 'पार्टनर'), tag: L('Join us', 'जुड़िए'), title: L('Host travellers with us.', 'हमारे साथ यात्रियों की मेज़बानी करें।'),
            text: L('Homestays, village tours and workspaces can apply. Our team reviews every listing.', 'होमस्टे, गाँव की सैर और वर्कस्पेस आवेदन कर सकते हैं। हमारी टीम हर लिस्टिंग जाँचती है।'), cta: L('Become a partner', 'पार्टनर बनें'), href: '/partner/join' },
    ];
    const bannerSlides = [
        { id: 'cab', tone: 'blue', photo: 'hero', tag: L('Instant Cab', 'इंस्टेंट कैब'), title: L('Shared seats on mountain roads.', 'पहाड़ी सड़कों पर शेयर्ड सीटें।'),
            text: L('Local drivers publish rides. Book only the seats you need.', 'स्थानीय ड्राइवर राइड डालते हैं। सिर्फ़ उतनी सीटें बुक करें जितनी चाहिए।'), cta: L('Find a ride', 'राइड खोजें'), href: '/cab' },
        { id: 'stays', tone: 'pine', photo: 'village', tag: L('Village homestays', 'गाँव के होमस्टे'), title: L('Stay where the hills feel like home.', 'जहाँ पहाड़ घर जैसे लगें, वहाँ ठहरें।'),
            text: L('Every host is checked by our team. Send a request — the host confirms.', 'हर होस्ट हमारी टीम जाँचती है। अनुरोध भेजें — होस्ट पक्का करते हैं।'), cta: L('Explore homestays', 'होमस्टे देखें'), href: '/homestays' },
        { id: 'partner', tone: 'night', photo: 'walk', tag: L('Partner with us', 'हमसे जुड़ें'), title: L('Run a homestay, tour or workspace?', 'होमस्टे, टूर या वर्कस्पेस चलाते हैं?'),
            text: L('Join Ghumo Pahad network and reach travellers looking for real village stays.', 'घूमो पहाड़ से जुड़िए और असली गाँव में ठहरना चाहने वाले यात्रियों तक पहुँचिए।'), cta: L('Become a partner', 'पार्टनर बनें'), href: '/partner/join' },
    ];
    // ---------- Homepage v2 (approved 4 Dec 2026): fixed section order, real data only ----------
    const heroRow = sections.find((s) => s.kind === 'hero') || { id: 'hero', title: '', title_hi: '', subtitle: '', subtitle_hi: '' };
    const [themes, workspaces] = await Promise.all([getThemes(), getListings('workspace', { limit: 3 })]);
    const hasPhoto = (l) => (l.image_url || PLACE_PHOTO[l.slug] ? 1 : 0);
    const destinations = locations.filter((l) => l.kind === 'destination').sort((a, b) => hasPhoto(b) - hasPhoto(a) || Number(b.is_featured) - Number(a.is_featured)).slice(0, 4);
    const packs = themes.slice(0, 3);
    const MONTHS = [['January', 'जनवरी'], ['February', 'फ़रवरी'], ['March', 'मार्च'], ['April', 'अप्रैल'], ['May', 'मई'], ['June', 'जून'],
        ['July', 'जुलाई'], ['August', 'अगस्त'], ['September', 'सितंबर'], ['October', 'अक्टूबर'], ['November', 'नवंबर'], ['December', 'दिसंबर']];
    const months = MONTHS.map(([en, hi], i) => ({
        short: L(en.slice(0, 3), hi), name: L(en, hi),
        places: locations.filter((l) => l.kind !== 'transport_hub' && goodIn(l.best_season, i + 1)).sort((x, y) => hasPhoto(y) - hasPhoto(x)).slice(0, 4)
            .map((l) => ({ id: l.id, slug: l.slug, name: pick(l, 'name'), summary: pick(l, 'summary'), image_url: l.image_url || null, photo: l.image_url ? null : (notePhoto(PLACE_PHOTO[l.slug]) || null) })),
    }));
    const faqs = (Array.isArray(settings.faqs) ? settings.faqs : []).map((f) => ({ q: pick(f, 'q'), a: pick(f, 'a') })).filter((f) => f.q && f.a).slice(0, 5);
    const contactText = {
        name: t('name'), email: t('email'), phone: t('phone'), your_message: t('your_message'), send_message: t('send_message'),
        message_sent: t('message_sent'), contact_unavailable: t('contact_unavailable'), loading: t('loading'),
        err_name: L('Please enter your name.', 'कृपया अपना नाम लिखें।'), err_email: L('Please enter a valid email.', 'कृपया सही ईमेल लिखें।'),
        err_phone: L('Please check the phone number.', 'कृपया फ़ोन नंबर जाँचें।'), err_message: L('Please write a message (at least 5 letters).', 'कृपया मैसेज लिखें (कम से कम 5 अक्षर)।'),
        err_rate: L('Too many messages. Please try again in a few minutes.', 'बहुत सारे मैसेज। कुछ मिनट बाद कोशिश करें।'), err_server: t('error'),
    };
    const contact = settings.contact || {};
    const mapLabels = { all: L('All', 'सभी'), offices: L('Our office', 'हमारा ऑफ़िस'), office: L('Our office', 'हमारा ऑफ़िस'), places: L('Places', 'जगहें'), villages: L('Villages', 'गाँव'), stays: L('Homestays', 'होमस्टे'), place: L('Place', 'जगह'), village: L('Village', 'गाँव'), stay: L('Homestay', 'होमस्टे'),
        view: L('View', 'देखें'), plan: L('Plan a trip here', 'यहाँ का ट्रिप प्लान करें'), map: L('Map of places', 'जगहों का नक्शा'), filter: L('Filter the map', 'नक्शा फ़िल्टर करें'), tap: L('Tap another pin to see it here.', 'दूसरी जगह देखने के लिए पिन पर टैप करें।'), alsoHere: L('Also here:', 'यहाँ और भी:') };
    ['thali', 'aipan', 'doli', 'bells', 'aipanPlate', 'walk', 'workBalcony', 'village', 'hero'].forEach(notePhoto);
    const check = <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>;

    return (<div className="home rf-home v2">
      {/* 1. Hero + booking tabs */}
      <section className="rf-hero">
        {heroRow.image_url ? <Cover url={heroRow.image_url} seed="hero" eager className="rf-hero-img"/> : <Photo name="hero" lang={lang} eager className="rf-hero-img"/>}
        <div className="wrap rf-hero-in">
          <p className="eyebrow">{L('Discover Uttarakhand', 'उत्तराखंड की खोज')}</p>
          <h1>{sTitle(heroRow) || L('Explore the real Himalayas.', 'असली हिमालय को करीब से जानें।')}</h1>
          <p className="rf-hero-sub">{sSub(heroRow) || L('Hidden villages, authentic stays, local culture and unforgettable journeys — planned with people who live here.', 'छिपे गाँव, स्थानीय होमस्टे, पहाड़ी संस्कृति और यादगार सफ़र — यहीं रहने वाले लोगों के साथ।')}</p>
        </div>
      </section>
      <div className="wrap"><HomeSearch lang={lang} labels={searchLabels(tr)} text={searchText}/></div>
      <ul className="wrap v2-trust">
        <li>{check}{L('Customised trip planning', 'आपकी पसंद का ट्रिप प्लान')}</li>
        <li>{check}{L('Flexible cab options', 'शेयर्ड और अपनी कैब')}</li>
        <li>{check}{L('Authentic local stays', 'असली स्थानीय होमस्टे')}</li>
        <li>{check}{L('Rooted in Uttarakhand communities', 'उत्तराखंड के गाँवों से जुड़े')}</li>
      </ul>

      {/* 2. Stories, 3. services, 4. highlight banner */}
      <Stories items={storyItems.map((x) => ({ ...x, photo: notePhoto(x.photo) }))} lang={lang}
        labels={{ title: L('Stories', 'स्टोरी'), open: L('Open story', 'स्टोरी खोलें'), close: L('Close story', 'स्टोरी बंद करें'), prev: L('Previous story', 'पिछली स्टोरी'), next: L('Next story', 'अगली स्टोरी'), brand: 'Ghumo Pahad' }}/>
      <Services tr={tr}/>
      <PromoBanner slides={bannerSlides.map((x) => ({ ...x, photo: notePhoto(x.photo) }))} lang={lang} labels={{ title: L('Highlights', 'ख़ास'), show: L('Show slide', 'स्लाइड दिखाएँ') }}/>

      {/* 5. Explore Uttarakhand */}
      <section className="wrap rf-sec">
        <Head eyebrow={L('Find your next escape', 'अगली मंज़िल चुनिए')} title={L('Explore Uttarakhand', 'उत्तराखंड घूमिए')} link="/destinations" label={L('View all destinations', 'सभी जगहें देखें')}/>
        {destinations.length ? <div className="rf-places v2-dests">
          {destinations.map((l) => <Tile key={l.id} link={`/destinations/${l.slug}`} cms={l.image_url} photo={l.image_url ? null : notePhoto(PLACE_PHOTO[l.slug])} seed={l.slug} lang={lang} title={pick(l, 'name')} sub={pick(l, 'summary')}/>)}
        </div> : <p className="rf-soft">{L('Places are being added. Check back soon.', 'जगहें जोड़ी जा रही हैं। जल्द देखिए।')}</p>}
      </section>

      {/* 6. Kinds of trip (themes) */}
      {packs.length ? <section className="wrap rf-sec">
        <Head eyebrow={L('Curated journeys', 'चुनी हुई यात्राएँ')} title={L('Pick your kind of trip', 'अपनी तरह का सफ़र चुनिए')} link="/experiences" label={L('All experiences', 'सभी अनुभव')}/>
        <div className="v2-packs">
          {packs.map((th) => (<Link key={th.id} className="v2-pack" href={`/experiences/${th.slug}`}>
            <span className="v2-pack-img">{THEME_PHOTO[th.slug] && !th.image_url ? <Photo name={notePhoto(THEME_PHOTO[th.slug])} lang={lang} alt=""/> : <Cover url={th.image_url || null} seed={th.slug} className="rf-art"/>}</span>
            <span className="v2-pack-b">
              <span className="v2-pack-tag">{L('Experience', 'अनुभव')}</span>
              <b>{pick(th, 'name')}</b>
              {pick(th, 'summary') ? <span>{pick(th, 'summary')}</span> : null}
              <span className="v2-pack-go">{L('Explore', 'देखें')} <Icon name="arrow" size={14}/></span>
            </span>
          </Link>))}
        </div>
      </section> : null}

      {/* 7. Stays + workation */}
      <section className="wrap rf-sec v2-duo">
        <Link className="v2-duo-card" href="/homestays">
          <Photo name="village" lang={lang} alt=""/>
          <span className="v2-duo-b">
            <span className="v2-chip">{L('Authentic stays', 'असली होमस्टे')}</span>
            <b>{L('Stay somewhere special.', 'कहीं ख़ास ठहरिए।')}</b>
            <span>{L('Local hospitality and peaceful mountain mornings with village families.', 'गाँव के परिवारों के साथ पहाड़ी मेहमाननवाज़ी और सुकून भरी सुबह।')}</span>
            <span className="btn btn-light">{L('Explore homestays', 'होमस्टे देखें')} <Icon name="arrow" size={16}/></span>
          </span>
        </Link>
        <Link className="v2-duo-card" href="#workation">
          <Photo name="workBalcony" lang={lang} alt=""/>
          <span className="v2-duo-b">
            <span className="v2-chip">{L('Work from mountains', 'पहाड़ से काम')}</span>
            <b>{L('Change your workspace.', 'अपना वर्कस्पेस बदलिए।')}</b>
            <span>{L('Mountain escapes set up for focused work, rest and inspiration.', 'काम, आराम और सुकून के लिए तैयार पहाड़ी ठिकाने।')}</span>
            <span className="btn btn-light">{L('Discover workations', 'वर्केशन देखें')} <Icon name="arrow" size={16}/></span>
          </span>
        </Link>
      </section>

      {/* 8. Work from Mountain */}
      <section className="rf-wfm" id="workation"><div className="wrap">
        <div className="rf-split">
          <div className="rf-split-img"><Photo name="workBalcony" lang={lang} alt={L('A laptop on a wooden balcony desk facing Himalayan valleys', 'हिमालय की घाटियों की ओर लकड़ी की बालकनी डेस्क पर लैपटॉप')}/></div>
          <div>
            <p className="eyebrow">{L('Work from Mountain', 'पहाड़ से काम')}</p>
            <h2>{L('Log in from the Himalayas.', 'हिमालय से लॉग-इन कीजिए।')}</h2>
            <p className="lead">{L('Swap traffic for pine forests. Mountain workspaces with internet, power backup and home-cooked food — each listing shows its own Wi‑Fi details.', 'ट्रैफ़िक छोड़िए, चीड़ के जंगल चुनिए। इंटरनेट, पावर बैकअप और घर के खाने वाले पहाड़ी वर्कस्पेस — हर लिस्टिंग में उसका Wi‑Fi विवरण।')}</p>
            <div className="rf-feats">
              <Feature icon="wifi" title={L('Wi‑Fi details listed', 'Wi‑Fi विवरण लिखा')} sub={L('Ask the host before you book', 'बुक करने से पहले होस्ट से पूछें')}/>
              <Feature icon="desk" title={L('A proper desk', 'सही डेस्क')} sub={L('Quiet places to work', 'काम के लिए शांत जगह')}/>
              <Feature icon="leaf" title={L('Home-cooked meals', 'घर का खाना')} sub={L('Local food every day', 'रोज़ स्थानीय खाना')}/>
              <Feature icon="mountain" title={L('Weekend walks', 'वीकेंड की सैर')} sub={L('Trails right outside', 'बाहर ही पगडंडियाँ')}/>
            </div>
            <Link className="btn" href="/workspaces">{L('Find a workspace', 'वर्कस्पेस खोजें')} <Icon name="arrow" size={16}/></Link>
          </div>
        </div>
        {workspaces.length ? <div className="mt"><Grid>{workspaces.map((x) => <ListingCard key={x.id} kind="workspace" x={x} tr={tr}/>)}</Grid></div>
            : <p className="rf-soft mt">{L('Workspaces are joining now.', 'वर्कस्पेस अभी जुड़ रहे हैं।')} <Link href="/partner/join">{t('become_partner')}</Link></p>}
      </div></section>

      {/* 9. Trip planner */}
      <section className="wrap rf-sec">
        <div className="v2-planner">
          <div>
            <p className="eyebrow">{L('Trip planner', 'ट्रिप प्लानर')}</p>
            <h2>{L('Your journey. Your way.', 'आपका सफ़र। आपके तरीक़े से।')}</h2>
            <p>{L('Tell us where you start, how many days and your budget. Get a day-wise Himalayan itinerary you can edit, save and print.', 'कहाँ से, कितने दिन और कितना बजट — बताइए। दिन-ब-दिन का प्लान पाइए, जिसे बदल, सेव और प्रिंट कर सकें।')}</p>
            <Link className="btn btn-light" href={signedIn ? '/plan' : '/login?next=/plan'}>{L('Start planning', 'प्लान शुरू करें')} <Icon name="arrow" size={16}/></Link>
          </div>
          <div className="v2-planner-grid">
            {[[L('Day-wise itinerary', 'दिन-ब-दिन प्लान')], [L('Budget outline', 'बजट का अंदाज़ा')], [L('Route map', 'रूट मैप')], [L('Weather by date', 'तारीख़ के हिसाब से मौसम')]].map(([x], i) => <div key={i}><b>0{i + 1}</b><span>{x}</span></div>)}
          </div>
        </div>
      </section>

      {/* 10. Where to go this month */}
      <section className="wrap rf-sec">
        <p className="eyebrow">{L('Year-round inspiration', 'हर महीने की प्रेरणा')}</p>
        <MonthPicker months={months} start={month - 1} lang={lang} labels={{ choose: L('Choose a month', 'महीना चुनें'), where: L('Where to go in', 'कहाँ जाएँ —'), best: L('Best in', 'सबसे अच्छा —'),
            note: L('Seasonal guide — check road and weather conditions before you travel.', 'मौसमी सुझाव — जाने से पहले सड़क और मौसम ज़रूर देखें।'), plan: L('Plan a trip here', 'यहाँ का ट्रिप प्लान करें'), view: L('View place', 'जगह देखें'),
            also: L('Also good:', 'ये भी अच्छे:'), empty: L('No places are tagged for this month yet.', 'इस महीने के लिए अभी कोई जगह नहीं जुड़ी।'), browse: L('Browse destinations', 'जगहें देखें') }}/>
      </section>

      {/* 11. Pahad Market */}
      <section className="wrap rf-sec">
        <div className="v2-market">
          <div>
            <p className="eyebrow">{L('Pahad Market', 'पहाड़ बाज़ार')}</p>
            <h2>{L('Take the hills home.', 'पहाड़ का स्वाद घर ले जाइए।')}</h2>
            <p>{L('Local food, handicrafts and small mountain businesses — opening soon.', 'स्थानीय खाना, हस्तकला और पहाड़ के छोटे कारोबार — जल्द आ रहा है।')}</p>
          </div>
          <Link className="btn btn-light" href="/contact">{L('Tell me when it opens', 'खुलने पर बताइए')}</Link>
        </div>
        <div className="v2-products">
          {[['honey', L('Himalayan honey', 'पहाड़ी शहद')], ['rajma', L('Pahadi rajma', 'पहाड़ी राजमा')], ['crafts', L('Handwoven crafts', 'हाथ की बुनाई')], ['herbal', L('Herbal products', 'जड़ी-बूटी उत्पाद')]].map(([k, n]) => (
            // eslint-disable-next-line @next/next/no-img-element
            <div key={k} className="v2-product"><img src={`/img/market/${k}.jpg`} alt="" width={72} height={72} loading="lazy"/><span><b>{n}</b><small>{L('Coming soon', 'जल्द आ रहा है')}</small></span></div>
          ))}
        </div>
      </section>

      {/* 12. Culture */}
      <Culture tr={tr}/>

      {/* 13. Partner + how joining works */}
      <section className="wrap rf-sec v2-join">
        <div className="v2-join-a">
          <p className="eyebrow">{L('Grow with us', 'हमारे साथ बढ़िए')}</p>
          <h2>{L('Become a partner', 'पार्टनर बनिए')}</h2>
          <p>{L('Join our network of homestays, cab drivers, village tours and workspaces. Meet our team at the Ghumo Pahad office.', 'होमस्टे, कैब ड्राइवर, गाँव की सैर और वर्कस्पेस के हमारे नेटवर्क से जुड़िए। घूमो पहाड़ ऑफ़िस में हमारी टीम से मिलिए।')}</p>
          <div className="v2-join-acts"><Link className="btn btn-accent" href="/partner/join">{t('become_partner')} <Icon name="arrow" size={16}/></Link><Link className="v2-link-light" href="/our-office">{L('Our office', 'हमारा ऑफ़िस')} →</Link></div>
        </div>
        <div className="v2-join-b">
          <p className="eyebrow">{L('How joining works', 'जुड़ना कैसे होता है')}</p>
          <h3>{L('Three steps to get listed', 'लिस्ट होने के तीन क़दम')}</h3>
          <ol>
            <li><b>1</b><span>{L('Register your homestay, tour, workspace or cab', 'अपना होमस्टे, टूर, वर्कस्पेस या कैब रजिस्टर करें')}</span></li>
            <li><b>2</b><span>{L('Our team checks your details', 'हमारी टीम आपकी जानकारी जाँचती है')}</span></li>
            <li><b>3</b><span>{L('Once approved, you go live and appear on the map', 'मंज़ूरी के बाद आप लाइव होते हैं और नक्शे पर दिखते हैं')}</span></li>
          </ol>
        </div>
      </section>

      {/* 14. Network map (real OpenStreetMap) */}
      {mapPoints.length ? <section className="wrap rf-sec">
        <Head eyebrow={L('Service network', 'सेवा नेटवर्क')} title={L('Our Himalayan network', 'हमारा हिमालयी नेटवर्क')} note={L('Our office, published destinations, villages and approved homestays on one map. Tap a pin.', 'हमारा ऑफ़िस, प्रकाशित जगहें, गाँव और मंज़ूर होमस्टे — एक नक्शे पर। किसी पिन पर टैप करें।')}/>
        <ExploreMap points={mapPoints} labels={mapLabels}/>
      </section> : null}

      {/* 15. Reviews (only real data) */}
      <HomeReviews google={settings.google_reviews || {}} reviews={reviews} L={L} lang={lang} pick={pick}/>

      {/* 16. Enquiry + FAQ */}
      <section className="wrap rf-sec v2-enq" id="enquiry">
        <div>
          <p className="eyebrow">{L('Let’s plan something', 'चलिए कुछ प्लान करें')}</p>
          <h2>{L('Tell us about your dream trip.', 'अपने सपनों की यात्रा के बारे में बताइए।')}</h2>
          <div className="panel"><ContactForm text={contactText} lang={lang}/></div>
        </div>
        <div>
          <h3>{L('Questions travellers ask', 'यात्री अक्सर पूछते हैं')}</h3>
          {faqs.length ? <div className="faq-list">{faqs.map((f, i) => <details key={i}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div>
              : <p className="muted">{L('Questions and answers are being added.', 'सवाल-जवाब जोड़े जा रहे हैं।')}</p>}
          <Link className="rf-more" href="/faq">{L('All questions', 'सभी सवाल')}<Icon name="arrow" size={14}/></Link>
          {contact.phone || contact.email ? <p className="muted small mt">{[contact.phone, contact.email].filter(Boolean).join(' · ')}</p> : null}
        </div>
      </section>

      <PhotoCredits names={[...used]} L={L}/>
      <WhatsAppButton number={contact.whatsapp} labels={{ button: 'WhatsApp', title: L('Chat with us', 'हमसे बात करें'), sub: L('Opens WhatsApp with a message ready.', 'WhatsApp में तैयार मैसेज के साथ खुलेगा।') }}
        messages={[L('Hi! I want to plan a trip.', 'नमस्ते! मुझे ट्रिप प्लान करनी है।'), L('Hi! I want to book a homestay.', 'नमस्ते! मुझे होमस्टे बुक करना है।'), L('Hi! I need help with a cab booking.', 'नमस्ते! कैब बुकिंग में मदद चाहिए।'), L('Hi! I want to list my homestay.', 'नमस्ते! मुझे अपना होमस्टे लिस्ट करना है।')]}/>
    </div>);
}
function Services({ tr }) {
    const { L } = tr;
    const item = (link, ic, tone, title) => (<Link href={link} key={link}><i className={`rf-tone-${tone}`}><Icon name={ic} size={26}/></i>{title}</Link>);
    return (<nav className="wrap rf-svc" aria-label={L('Services', 'सेवाएँ')}>
      {item('/cab', 'car', 'blue', L('Instant Cab', 'इंस्टेंट कैब'))}
      {item('/plan', 'map', 'green', L('Trip Planner', 'ट्रिप प्लानर'))}
      {item('/homestays', 'house', 'amber', L('Homestays', 'होमस्टे'))}
      {item('/workspaces', 'desk', 'violet', L('Workations', 'वर्केशन'))}
      {item('/village-tours', 'people', 'green', L('Village tours', 'गाँव की सैर'))}
      {item('/destinations', 'mountain', 'blue', L('Destinations', 'जगहें'))}
      {item('/itineraries', 'route', 'amber', L('Itineraries', 'यात्रा प्लान'))}
      {item('/our-office', 'pin', 'violet', L('Our office', 'हमारा ऑफ़िस'))}
    </nav>);
}
function Culture({ tr }) {
    const { t, L, lang } = tr;
    const cards = [
        ['thali', L('Pahadi kitchens', 'पहाड़ी रसोई'), L('Mandua roti, bhatt and local greens', 'मंडुए की रोटी, भट्ट और पहाड़ी साग')],
        ['aipan', L('Aipan art', 'ऐपण कला'), L('Kumaon’s red-and-white folk art', 'कुमाऊँ की लाल-सफ़ेद लोक कला')],
        ['doli', L('Devta doli and fairs', 'देवता की डोली और मेले'), L('Village festivals and processions', 'गाँव के त्योहार और यात्राएँ')],
        ['bells', L('Temple traditions', 'मंदिर परंपराएँ'), L('Bells, prayers and old shrines', 'घंटियाँ, प्रार्थना और पुराने मंदिर')],
        ['aipanPlate', L('Aipan crafts', 'ऐपण हस्तकला'), L('Painted by local artists', 'स्थानीय कलाकारों की बनाई')],
        ['walk', L('Village walks', 'गाँव की सैर'), L('Paths, fields and old houses', 'पगडंडियाँ, खेत और पुराने घर')],
    ];
    return (<section className="wrap rf-sec">
      <Head eyebrow={t('culture_eyebrow')} title={t('culture_h')} link="/village-tours" label={t('culture_btn')}/>
      <div className="rf-culture">
        {cards.map(([p, title, sub]) => <Tile key={p} link="/village-tours" photo={p} lang={lang} title={title} sub={sub}/>)}
      </div>
    </section>);
}
