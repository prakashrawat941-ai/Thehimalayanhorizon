import Link from 'next/link';
import { getSettings } from '@/lib/data';
import { APP_VERSION } from '@/lib/config';
import { LangToggle } from './LangToggle';
export async function Footer({ tr, signedIn }) {
    const { t, L } = tr;
    const settings = await getSettings();
    const social = settings.social || {};
    const channels = ['YouTube','Instagram','Facebook','LinkedIn'];
    const col = (title, links) => (<div className="footer-col">
      <strong>{title}</strong>
      {links.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
    </div>);
    return (<footer className="footer">
      <div className="footer-inner">
        <Link className="footer-brand" href="/">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="footer-mark" src="/img/brand/mark.png" alt="" width={48} height={46}/>
          <span><strong>{L('The Himalayan Horizon', 'द हिमालयन होराइज़न')}</strong><small>{t('tagline')}</small></span>
        </Link>
        <div className="footer-cols">
          {col(t('explore'), [['/destinations', t('destinations')], ['/villages', t('villages')], ['/experiences', t('experiences')], ['/itineraries', t('itineraries')]])}
          {col(L('Book', 'बुक करें'), [['/homestays', t('stays')], ['/village-tours', t('village_tours')], ['/workspaces', t('workspaces')], ['/cab', t('cabs')], ['/plan', t('nav_planner')]])}
          {col(t('footer_about'), [['/our-story', t('our_story')], ['/about', t('about')], ['/our-office', t('our_office')], ['/blog', t('blog')], ['/gallery', t('gallery')]])}
          {col(t('footer_help'), [['/contact', t('contact')], ['/faq', t('faq')], ['/partner/join', t('become_partner')], ['/privacy', t('privacy')], ['/terms', t('terms')]])}
        </div>
        <div className="gp-footer-extra"><strong>Ghumo Pahad · Powered by The Himalayas Group</strong><p>One Life. Live it.</p><p>{L('Office','कार्यालय')}: Village Surmoli, Post Deghat, Almora, Uttarakhand, India</p><strong>{L('Connect with us','हमसे जुड़ें')}</strong><div className="gp-social">{channels.map(n=>{const url=Object.entries(social).find(([k])=>k.toLowerCase()===n.toLowerCase())?.[1];return typeof url==='string' && /^https:\/\//.test(url) ? <a key={n} href={url} target="_blank" rel="noopener noreferrer">{n}</a> : <span key={n}>{n} · {L('Coming soon','जल्द')}</span>;})}</div></div><div className="footer-end">
          <span className="muted small">© {new Date().getFullYear()} The Himalayan Horizon · {t('footer_note')} · v{APP_VERSION}</span>
          <LangToggle lang={tr.lang} signedIn={signedIn}/>
        </div>
      </div>
    </footer>);
}
