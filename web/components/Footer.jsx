import Link from 'next/link';
import { APP_VERSION } from '@/lib/config';
import { LangToggle } from './LangToggle';
export function Footer({ tr, signedIn }) {
    const { t, L } = tr;
    const col = (title, links) => (<div className="footer-col">
      <strong>{title}</strong>
      {links.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
    </div>);
    return (<footer className="footer">
      <div className="footer-inner">
        <Link className="footer-brand" href="/">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <span className="footer-logo"><img src="/img/brand/logo-ghumo-pahad.png" alt={L('Ghumo Pahad by The Himalayas Group', 'घूमो पहाड़ — द हिमालयाज़ ग्रुप')} width={646} height={180}/></span>
          <small>{t('tagline')}</small>
        </Link>
        <div className="footer-cols">
          {col(t('explore'), [['/destinations', t('destinations')], ['/villages', t('villages')], ['/experiences', t('experiences')], ['/itineraries', t('itineraries')]])}
          {col(L('Book', 'बुक करें'), [['/homestays', t('stays')], ['/village-tours', t('village_tours')], ['/workspaces', t('workspaces')], ['/cab', t('cabs')], ['/plan', t('nav_planner')]])}
          {col(t('footer_about'), [['/our-story', t('our_story')], ['/about', t('about')], ['/our-office', t('our_office')], ['/blog', t('blog')], ['/gallery', t('gallery')]])}
          {col(t('footer_help'), [['/contact', t('contact')], ['/faq', t('faq')], ['/partner/join', t('become_partner')], ['/privacy', t('privacy')], ['/terms', t('terms')]])}
        </div>
        <div className="footer-end">
          <span className="muted small">© {new Date().getFullYear()} Ghumo Pahad · The Himalayas Group · {t('footer_note')} · v{APP_VERSION}</span>
          <LangToggle lang={tr.lang} signedIn={signedIn}/>
        </div>
      </div>
    </footer>);
}
