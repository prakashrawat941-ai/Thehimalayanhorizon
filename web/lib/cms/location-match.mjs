const norm=v=>String(v??'').trim().toLocaleLowerCase().replace(/\s+/g,' ');
export function catalogueMatches(places,name,district=''){
 const q=norm(name),d=norm(district);if(q.length<2)return [];
 return places.filter(p=>p.is_active!==false).map(p=>{
 const names=[p.name,p.name_hi,...(Array.isArray(p.aliases)?p.aliases:[])].map(norm).filter(Boolean);
 const score=names.includes(q)?100:names.some(n=>n.startsWith(q))?70:names.some(n=>n.includes(q))?40:0;
 return {...p,matchScore:score?score+(d&&norm(p.district)===d?15:0):0};
 }).filter(p=>p.matchScore>0).sort((a,b)=>b.matchScore-a.matchScore||String(a.name).localeCompare(String(b.name))).slice(0,20);
}
export function catalogueFields(p){
 const kind={city:'town',hub:'transport_hub',town:'town',village:'village',destination:'destination',transport_hub:'transport_hub'}[p.kind]||'destination';
 const row={name:p.name,name_hi:p.name_hi||'',district:p.district||'',kind,slug:String(p.name||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),is_published:false};
 if(['Garhwal','Kumaon','Both'].includes(p.region))row.region=p.region;
 if(typeof p.lat==='number'&&typeof p.lng==='number'&&Number.isFinite(p.lat)&&Number.isFinite(p.lng)&&Math.abs(p.lat)<=90&&Math.abs(p.lng)<=180&&!(p.lat===0&&p.lng===0)){row.lat=p.lat;row.lng=p.lng;}
 return row;
}
