export const MODULES={gallery:'Media & Gallery',banner:'Banners & Ads',story:'Stories',update:'Updates & Announcements',feature:'Feature Highlights',location:'Location & Contact'};
export const ICONS=['mountain','car','house','map','camera','sparkles','briefcase','heart'];
export const isKind=k=>typeof k==='string'&&Object.hasOwn(MODULES,k);
export const safeLink=v=>typeof v==='string'&&(!v||(/^\/(?!\/)[^\\\s]*$/.test(v))||(/^https:\/\/[^\s\\]+$/.test(v)));
export const safeMedia=v=>typeof v==='string'&&(!v||(/^\/img\/[a-z0-9._/-]+$/i.test(v)&&!v.split('/').includes('..'))||/^https:\/\/[^\s\\]+$/.test(v));
export const blank=kind=>({kind,title:'',body:'',media_url:'',media_type:'image',alt_text:'',link_url:'',link_label:'',icon:'mountain',active:false,priority:99,pinned:false,starts_at:null,ends_at:null,expire_24h:false,city:'',address:'',phone:'',email:'',lat:null,lng:null});
export function cleanContent(kind,input){
 if(!isKind(kind)||!input||typeof input!=='object'||Array.isArray(input))throw Error('Invalid content.');
 const out=blank(kind);
 const limits={title:160,body:12000,media_url:2048,alt_text:300,link_url:2048,link_label:80,city:120,address:500,phone:40,email:254};
 for(const [k,max] of Object.entries(limits)){if(input[k]!==undefined&&typeof input[k]!=='string')throw Error('Invalid '+k);out[k]=(input[k]??'').trim();if(out[k].length>max)throw Error(k+' is too long.');}
 if(!out.title)throw Error('Title is required.');
 if(!safeLink(out.link_url)||!safeMedia(out.media_url))throw Error('Use a relative website link or HTTPS URL.');
 out.media_type=kind==='story'&&input.media_type==='video'?'video':'image';
 out.icon=ICONS.includes(input.icon)?input.icon:'mountain';
 out.active=input.active===true;out.pinned=kind==='update'&&input.pinned===true;out.expire_24h=kind==='story'&&input.expire_24h===true;
 out.priority=Number(input.priority??99);if(!Number.isInteger(out.priority)||out.priority<0||out.priority>10000)throw Error('Priority must be 0–10000.');
 for(const k of ['starts_at','ends_at']){const v=input[k];if(v){const t=new Date(v);if(!Number.isFinite(t.getTime()))throw Error('Invalid schedule.');out[k]=t.toISOString();}}
 if(out.starts_at&&out.ends_at&&out.ends_at<=out.starts_at)throw Error('End must be later than start.');
 for(const k of ['lat','lng']){const v=input[k];out[k]=v===null||v===undefined||v===''?null:Number(v);}
 const {lat,lng}=out;if((lat!==null||lng!==null)&&(!Number.isFinite(lat)||!Number.isFinite(lng)||Math.abs(lat)>90||Math.abs(lng)>180||(lat===0&&lng===0)))throw Error('Enter both valid coordinates or leave both empty.');
 if(out.active&&['gallery','banner','story'].includes(kind)&&(!out.media_url||(out.media_type==='image'&&!out.alt_text)))throw Error('Published media requires a file and image alt text.');
 if(out.active&&kind==='location'&&(!out.city||!out.address))throw Error('Published contact locations require city and address.');
 if(out.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(out.email))throw Error('Invalid email.');
 return out;
}
export function visibleContent(rows,now=Date.now()){
 return rows.filter(r=>isKind(r.kind)&&r.active&&(!r.starts_at||Date.parse(r.starts_at)<=now)&&(!r.ends_at||Date.parse(r.ends_at)>now)&&(!(r.kind==='story'&&r.expire_24h)||Math.max((r.published_at?Date.parse(r.published_at):0),r.starts_at?Date.parse(r.starts_at):0)+86400000>now)).sort((a,b)=>Number(!!b.pinned)-Number(!!a.pinned)||a.priority-b.priority||String(a.id).localeCompare(String(b.id)));
}
