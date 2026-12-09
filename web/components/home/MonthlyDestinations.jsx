import Link from 'next/link';
import {Cover} from '@/components/Cover';
export function MonthlyDestinations({months,L,lang,pick,title,note}){
 const fmt=new Intl.DateTimeFormat(lang==='hi'?'hi-IN':'en-IN',{month:'long',year:'numeric',timeZone:'UTC'});
 return <section className="wrap rf-sec gp-months" id="monthly-destinations" aria-labelledby="monthly-title">
  <div className="rf-head"><div><p className="eyebrow">{L('Plan ahead','पहले से योजना बनाएँ')}</p><h2 id="monthly-title">{title||L('Month-wise Destination Suggestions','महीने के अनुसार जगहें')}</h2><p className="muted">{note||L('This month and the next three months. Updated automatically using published destination season information.','इस महीने और अगले तीन महीने। प्रकाशित जगहों की मौसमी जानकारी के अनुसार अपने आप अपडेट।')}</p></div><Link className="rf-more" href="/destinations">{L('Explore all destinations','सभी जगहें देखें')}</Link></div>
  <div className="gp-month-grid">{months.map(m=><article className="gp-month-card" key={m.key} data-month={m.key} data-current={m.current}>
   <div className="gp-month-top"><h3>{fmt.format(new Date(Date.UTC(m.year,m.month-1,1)))}</h3>{m.current?<span className="gp-month-current">{L('Current month','इस महीने')}</span>:null}</div>
   {m.places.length?<div className="gp-month-places">{m.places.map(l=><Link className="gp-month-place" key={l.id} href={'/destinations/'+encodeURIComponent(l.slug)}><Cover url={l.image_url||null} seed={l.slug} className="gp-month-photo"/><span><strong>{pick(l,'name')}</strong><small>{l.district||l.best_season}</small></span></Link>)}</div>:<div className="gp-month-foot">{L('No published seasonal recommendations yet.','अभी मौसमी सुझाव प्रकाशित नहीं हैं।')} <Link href="/destinations">{L('Browse destinations','जगहें देखें')}</Link></div>}
  </article>)}</div><p className="gp-month-foot">{L('Seasonal guidance is not a live weather or road forecast. Check local weather, road access and activity availability before travel.','मौसमी सुझाव लाइव मौसम या सड़क की जानकारी नहीं हैं। यात्रा से पहले मौसम, सड़क और गतिविधि की उपलब्धता जाँचें।')}</p>
 </section>
}
