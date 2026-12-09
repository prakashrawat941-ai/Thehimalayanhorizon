'use client';
import {createContext,useContext,useEffect,useMemo,useState,useRef} from 'react';
import {useRouter} from 'next/navigation';
import {browserDb} from '@/lib/supabase/client';
import {visibleContent,safeLink,safeMedia} from '@/lib/cms/homepage.mjs';
import {Stories} from './Stories';
import {PromoBanner} from './PromoBanner';
import {CmsRichText} from './CmsRichText';
import {Mountain,Car,House,Map,Camera,Sparkles,Briefcase,Heart} from 'lucide-react';
const icons={mountain:Mountain,car:Car,house:House,map:Map,camera:Camera,sparkles:Sparkles,briefcase:Briefcase,heart:Heart};
const Context=createContext([]);
export function HomepageContentProvider({initial,initialLayoutVersion,children}){
 const [rows,setRows]=useState(initial);const version=useRef(initialLayoutVersion);const router=useRouter();
 useEffect(()=>{let alive=true,controller;async function refresh(){controller?.abort();controller=new AbortController();try{const r=await fetch('/api/homepage',{cache:'no-store',signal:controller.signal});if(r.ok){const data=await r.json();if(alive&&Array.isArray(data.rows)){setRows(old=>JSON.stringify(old)===JSON.stringify(data.rows)?old:data.rows);if(data.layoutVersion&&data.layoutVersion!==version.current){version.current=data.layoutVersion;router.refresh();}}}}catch{}}
 const db=browserDb();const channel=db.channel('public-homepage-cms').on('postgres_changes',{event:'*',schema:'public',table:'homepage_content'},refresh).subscribe();
 const interval=setInterval(refresh,15000);
 window.addEventListener('focus',refresh);refresh();return()=>{alive=false;controller?.abort();clearInterval(interval);window.removeEventListener('focus',refresh);db.removeChannel(channel);};
 },[router]);
 const visible=useMemo(()=>visibleContent(rows),[rows]);return <Context.Provider value={visible}>{children}</Context.Provider>;
}
const cta=r=>r.link_url&&safeLink(r.link_url)?<a className="btn btn-ghost" href={r.link_url}>{r.link_label||'Learn more'}</a>:null;
const mapped=r=>({id:r.id,label:r.title,title:r.title,text:r.body,mediaUrl:safeMedia(r.media_url)?r.media_url:'',mediaType:r.media_type,alt:r.alt_text,cta:r.link_label||'Learn more',href:safeLink(r.link_url)?r.link_url:'',tone:'blue'});
export function HomepageStoryBar({lang,title='Stories'}){const rows=useContext(Context);const items=useMemo(()=>rows.filter(r=>r.kind==='story').map(mapped),[rows]);return <Stories items={items} lang={lang} labels={{title,open:'Open story',close:'Close story',prev:'Previous story',next:'Next story',brand:'Ghumo Pahad'}}/>;}
export function HomepageCampaigns({lang,title='Highlights'}){const rows=useContext(Context);const slides=useMemo(()=>rows.filter(r=>r.kind==='banner').map(mapped),[rows]);return <PromoBanner slides={slides} lang={lang} labels={{title,show:'Show slide'}}/>;}
export function HomepageEditorial({kind,title,note}={}){const rows=useContext(Context);const updates=rows.filter(r=>r.kind==='update'),features=rows.filter(r=>r.kind==='feature'),gallery=rows.filter(r=>r.kind==='gallery');
 return <>{(!kind||kind==='update')&&updates.length?<section className="wrap rf-sec hc-public"><h2>{title||"What's New"}</h2>{note?<p>{note}</p>:null}<div className="hc-grid">{updates.map(r=><article key={r.id}>{r.pinned?<small>Pinned</small>:null}<h3>{r.title}</h3><time>{new Date(r.published_at||r.created_at).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata'})}</time><CmsRichText text={r.body}/>{cta(r)}</article>)}</div></section>:null}
 {(!kind||kind==='feature')&&features.length?<section className="wrap rf-sec hc-public"><h2>{title||"New Features"}</h2>{note?<p>{note}</p>:null}<div className="hc-grid">{features.map(r=>{const I=icons[r.icon]||Mountain;return <article key={r.id}>{r.media_url&&safeMedia(r.media_url)?<img src={r.media_url} alt={r.alt_text} loading="lazy"/>:<I size={32}/>}<h3>{r.title}</h3><CmsRichText text={r.body}/>{cta(r)}</article>})}</div></section>:null}
 {(!kind||kind==='gallery')&&gallery.length?<section className="wrap rf-sec hc-public"><h2>{title||"Photo Gallery"}</h2>{note?<p>{note}</p>:null}<div className="hc-grid">{gallery.map(r=><figure key={r.id}>{safeMedia(r.media_url)&&r.media_url?<img src={r.media_url} alt={r.alt_text} loading="lazy"/>:null}<figcaption><strong>{r.title}</strong><p>{r.body}</p>{cta(r)}</figcaption></figure>)}</div></section>:null}</>;
}
export function HomepageContacts(){const rows=useContext(Context).filter(r=>r.kind==='location');if(!rows.length)return null;return <div className="hc-public"><h3>Location & Contact</h3><div className="hc-grid">{rows.map(r=><article key={r.id}><h4>{r.title}</h4><p>{r.city} · {r.address}</p>{r.phone?<p>{r.phone}</p>:null}{r.email?<p>{r.email}</p>:null}{r.lat!=null&&r.lng!=null?<a href={'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(r.lat+','+r.lng)} target="_blank" rel="noreferrer">Directions</a>:null}{cta(r)}</article>)}</div></div>;}
