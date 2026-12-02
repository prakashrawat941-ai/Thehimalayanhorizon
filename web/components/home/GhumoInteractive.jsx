'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export function HeroMotion({slides,pauseLabel,playLabel}) {
 const [index,setIndex]=useState(0),[paused,setPaused]=useState(false);
 useEffect(()=>{const q=window.matchMedia('(prefers-reduced-motion: reduce)'); if(q.matches)setPaused(true);},[]);
 useEffect(()=>{if(paused||slides.length<2)return;const id=setInterval(()=>setIndex(i=>(i+1)%slides.length),6000);return ()=>clearInterval(id);},[paused,slides.length]);
 return <><div className="gp-slides" aria-hidden="true">{slides.map((s,i)=><img key={s.src} src={s.src} alt="" className={i===index?'is-active':''} fetchPriority={i===0?'high':'auto'} decoding="async"/>)}</div><div className="gp-slide-controls"><button type="button" onClick={()=>setPaused(p=>!p)} aria-label={paused?playLabel:pauseLabel}>{paused?'▶':'Ⅱ'}</button>{slides.map((s,i)=><button type="button" key={s.src} aria-label={s.label} aria-pressed={index===i} onClick={()=>setIndex(i)}>{i+1}</button>)}</div></>;
}
export function MonthPicker({initial,months,lang}) {
 const [selected,setSelected]=useState(initial);
 const L=(en,hi)=>lang==='hi'?hi:en;
 const format=new Intl.DateTimeFormat(lang==='hi'?'hi-IN':'en-IN',{month:'short',timeZone:'UTC'});
 return <><div className="gp-months" role="group" aria-label={L('Choose month','महीना चुनें')}>{months.map((_,i)=><button key={i} type="button" aria-pressed={selected===i+1} onClick={()=>setSelected(i+1)}>{format.format(new Date(Date.UTC(2026,i,1)))}</button>)}</div><div aria-live="polite" className="gp-month-results">{months[selected-1].length?months[selected-1].map(p=><Link key={p.slug} href={'/destinations/'+p.slug}><strong>{p.name}</strong><span>{p.summary}</span></Link>):<p>{L('No published recommendations for this month yet.','इस महीने के लिए सुझाव अभी प्रकाशित नहीं हैं।')}</p>}</div></>;
}
export function StoryPicker({places,lang}) {
 const [slug,setSlug]=useState(''),[mode,setMode]=useState('customer');
 const L=(en,hi)=>lang==='hi'?hi:en;
 const filtered=slug?places.filter(p=>p.slug===slug):places;
 return <><div className="gp-story-controls"><button type="button" aria-pressed={mode==='customer'} onClick={()=>setMode('customer')}>{L('Customer stories','यात्री अनुभव')}</button><button type="button" aria-pressed={mode==='admin'} onClick={()=>setMode('admin')}>{L('Destination updates','स्थान जानकारी')}</button><label>{L('Location','स्थान')} <select value={slug} onChange={e=>setSlug(e.target.value)}><option value="">{L('All locations','सभी स्थान')}</option>{places.map(p=><option key={p.slug} value={p.slug}>{p.name}</option>)}</select></label></div><div className="gp-story-grid" aria-live="polite">{mode==='customer'?filtered.flatMap(p=>p.reviews.map(r=><article key={r.id}><Link href={'/destinations/'+p.slug}>{p.name}</Link><p>{r.body}</p></article>)):filtered.map(p=><article key={p.slug}><Link href={'/destinations/'+p.slug}>{p.name}</Link><p>{p.summary}</p></article>)}</div>{mode==='customer'&&!filtered.some(p=>p.reviews.length)?<p className="rf-soft">{L('No approved traveller experiences yet.','अभी कोई मंज़ूर यात्री अनुभव नहीं है।')}</p>:null}<Link className="rf-more" href={slug?'/destinations/'+slug:'/destinations'}>{L('Share an experience on a destination page','जगह के पेज पर अनुभव साझा करें')}</Link></>;
}
