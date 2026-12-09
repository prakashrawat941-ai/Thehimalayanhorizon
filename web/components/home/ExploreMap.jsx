'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { loadLeaflet, TILE, ATTR } from '@/components/trip/leaflet';

const COLORS={service:'#075985',office:'#b42318',partner:'#147d48'};
const SYMBOLS={service:'◆',office:'★',partner:'●'};
const TYPES=['service','office','partner'];
const SERVICES=['planner','cab','homestay','workspace','village_tour'];
const distance=(a,b)=>{const r=Math.PI/180,dlat=(b.lat-a.lat)*r,dlng=(b.lng-a.lng)*r;const x=Math.sin(dlat/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin(dlng/2)**2;return 6371*2*Math.asin(Math.min(1,Math.sqrt(x)));};
export function ExploreMap({points=[],directoryError=false,lang='en'}) {
  const L=(en,hi)=>lang==='hi'?hi:en;
  const names={service:L('Our services','हमारी सेवाएँ'),office:L('Branch offices','हमारे कार्यालय'),partner:L('Our partners','हमारे पार्टनर')};
  const serviceNames={planner:L('Trip planning','यात्रा योजना'),cab:L('Instant cab','इंस्टेंट कैब'),homestay:L('Homestays','होमस्टे'),workspace:L('Workation','वर्केशन'),village_tour:L('Village tours','गाँव की सैर')};
  const descriptions={service:L('Published destinations, listings and available rides.','प्रकाशित गंतव्य, लिस्टिंग और उपलब्ध राइड।'),office:L('Approved active offices with published coordinates.','प्रकाशित निर्देशांक वाले स्वीकृत सक्रिय कार्यालय।'),partner:L('Approved businesses with a published listing and area location.','प्रकाशित लिस्टिंग और क्षेत्र वाले स्वीकृत व्यवसाय।')};
  const box=useRef(null),map=useRef(null),layer=useRef(null);
  const [filter,setFilter]=useState('all'),[service,setService]=useState('all'),[sel,setSel]=useState(null),[failed,setFailed]=useState(false),[position,setPosition]=useState(null),[locating,setLocating]=useState(false),[geoError,setGeoError]=useState(false);
  const router=useRouter();
  const shown=useMemo(()=>points.filter(p=>(filter==='all'||p.kind===filter)&&(filter!=='service'||service==='all'||p.service===service)),[points,filter,service]);
  const ordered=useMemo(()=>position?[...shown].sort((a,b)=>distance(position,a)-distance(position,b)):shown,[shown,position]);
  const cur=ordered.find(p=>p.id===sel)||ordered[0];
  useEffect(()=>{let alive=true;loadLeaflet().then(leaf=>{
    if(!alive||!box.current)return;
    if(!map.current){map.current=leaf.map(box.current,{scrollWheelZoom:false}).setView([30.0,79.4],7);leaf.tileLayer(TILE,{attribution:ATTR,maxZoom:18}).addTo(map.current);}
    layer.current?.remove();layer.current=leaf.layerGroup().addTo(map.current);
    const groups=new Map();for(const p of shown){const k=p.lat+','+p.lng;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(p);}
    const bounds=[];for(const list of groups.values()){
      const p=list.find(x=>x.kind==='office')||list[0];
      const html='<span style="background:'+COLORS[p.kind]+'"><i>'+SYMBOLS[p.kind]+'</i></span>'+(list.length>1?'<b>'+list.length+'</b>':'');
      const icon=leaf.divIcon({className:'hx-pin gp-network-pin',html,iconSize:[30,30],iconAnchor:[15,28]});
      leaf.marker([p.lat,p.lng],{icon,title:list.map(x=>x.name).join(', '),keyboard:true}).addTo(layer.current).on('click',()=>setSel(p.id));
      bounds.push([p.lat,p.lng]);
    }
    if(position)map.current.setView([position.lat,position.lng],10);
    else if(bounds.length>1)map.current.fitBounds(bounds,{padding:[35,35],maxZoom:11});
    else if(bounds.length===1)map.current.setView(bounds[0],11);
    else map.current.setView([30.0,79.4],7);
    map.current.invalidateSize();
  }).catch(()=>{if(alive)setFailed(true)});return()=>{alive=false}},[shown,position]);
  useEffect(()=>()=>{map.current?.remove();map.current=null;layer.current=null},[]);
  const locate=()=>{if(!navigator.geolocation){setGeoError(true);return;}setLocating(true);setGeoError(false);navigator.geolocation.getCurrentPosition(p=>{setPosition({lat:p.coords.latitude,lng:p.coords.longitude});setLocating(false);setSel(null)},()=>{setGeoError(true);setLocating(false)},{enableHighAccuracy:false,timeout:10000,maximumAge:60000})};
  const choose=(k)=>{setFilter(k);setService('all');setSel(null)};
  const select=(p)=>{setSel(p.id);map.current?.panTo([p.lat,p.lng])};
  return <div className="gp-network-body">
    <div className="gp-network-toolbar">
      <div className="gp-network-filters" role="group" aria-label={L('Map filter','नक्शा फ़िल्टर')}>
        {['all',...TYPES].map(k=><button type="button" key={k} aria-pressed={filter===k} onClick={()=>choose(k)}>{k==='all'?L('All locations','सभी स्थान'):names[k]}</button>)}
      </div>
      <div className="gp-network-actions"><button type="button" className="btn btn-sm btn-ghost" onClick={locate} disabled={locating}>{locating?L('Locating…','खोज रहे हैं…'):L('Near me','मेरे पास')}</button>{position?<button type="button" className="btn btn-sm btn-ghost" onClick={()=>setPosition(null)}>{L('Reset location','स्थान रीसेट करें')}</button>:null}<button type="button" className="btn btn-sm btn-ghost" onClick={()=>router.refresh()}>{L('Refresh','रीफ़्रेश')}</button></div>
    </div>
    {filter==='service'?<label className="gp-network-select">{L('Service type','सेवा प्रकार')}<select className="input" value={service} onChange={e=>{setService(e.target.value);setSel(null)}}><option value="all">{L('All services','सभी सेवाएँ')}</option>{SERVICES.map(k=><option key={k} value={k}>{serviceNames[k]}</option>)}</select></label>:null}
    {geoError?<p className="small muted" role="status">{L('Location permission unavailable. You can still browse all locations.','स्थान अनुमति नहीं मिली। सभी स्थान अभी भी देख सकते हैं।')}</p>:null}
    {directoryError?<p className="small muted" role="status">{L('Office and partner directory temporarily unavailable.','कार्यालय और पार्टनर निर्देशिका अभी उपलब्ध नहीं है।')}</p>:null}
    <div className="gp-network-layout">
      <div className="hx-map">
        {failed?<div className="gp-network-empty" role="status">{L('Map tiles could not load. Browse the location list instead.','नक्शा लोड नहीं हुआ। स्थान सूची देखें।')}</div>:<div ref={box} className="hx-map-box gp-network-map" role="region" aria-label={L('Interactive network map','इंटरैक्टिव नेटवर्क नक्शा')}/>}
        {!shown.length?<div className="gp-network-empty" role="status">{L('No published locations in this category yet.','इस श्रेणी में अभी प्रकाशित स्थान नहीं हैं।')}</div>:null}
      </div>
      <aside className="gp-network-list">
        <h3>{L('Explore locations','स्थान देखें')}</h3>
        {ordered.length?<ul>{ordered.map(p=><li key={p.id}><button type="button" aria-pressed={cur?.id===p.id} onClick={()=>select(p)}><span style={{color:COLORS[p.kind]}}>{SYMBOLS[p.kind]}</span><span><b>{p.name}</b><small>{p.sub}{position?' · '+distance(position,p).toFixed(1)+' km '+L('approx.','लगभग'):''}</small></span></button></li>)}</ul>:<p className="muted small">{L('New locations appear here when published.','प्रकाशित होने पर नए स्थान यहाँ दिखेंगे।')}</p>}
        {cur?<div className="hx-pop" aria-live="polite"><span className="hx-pop-kind" style={{background:COLORS[cur.kind]}}>{names[cur.kind]}</span><h3>{cur.name}</h3><p>{cur.sub}</p>{cur.categories?.length?<p>{cur.categories.map(k=>serviceNames[k]||k).join(' · ')}</p>:null}<div className="hx-acts"><Link className="btn btn-sm" href={cur.href}>{L('View details','जानकारी देखें')}</Link><a className="btn btn-sm btn-ghost" href={'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(cur.lat+','+cur.lng)} target="_blank" rel="noopener noreferrer">{cur.approximate?L('Area directions','क्षेत्र का रास्ता'):L('Directions','रास्ता')}</a>{cur.plan?<Link className="btn btn-sm btn-ghost" href={cur.plan}>{L('Plan trip','यात्रा योजना')}</Link>:null}</div>{cur.approximate?<p className="small muted">{L('Pin represents the published area, not an exact property address.','पिन प्रकाशित क्षेत्र दर्शाता है, सटीक संपत्ति पता नहीं।')}</p>:null}</div>:null}
      </aside>
    </div>
    <div className="gp-network-legend" aria-label={L('Network categories','नेटवर्क श्रेणियाँ')}>{TYPES.map(k=><button type="button" key={k} onClick={()=>choose(k)} aria-pressed={filter===k}><span className="gp-network-symbol" style={{background:COLORS[k]}}>{SYMBOLS[k]}</span><span><strong>{names[k]}</strong><small>{descriptions[k]}</small><b>{points.filter(p=>p.kind===k).length} {L('map locations','नक्शा स्थान')}</b></span></button>)}</div>
  </div>;
}
