const norm=v=>String(v??'').trim().toLowerCase().replace(/\s+/g,' ');
export function matchingLocations(rows,row,id){return rows.filter(r=>r.id!==id&&((norm(row.slug)&&norm(r.slug)===norm(row.slug))||(norm(row.name)&&norm(r.name)===norm(row.name)&&(!norm(row.district)||norm(r.district)===norm(row.district)))));}
export function validateCmsRow(table,row,previous,rows=[],idField='id'){
 if(table==='locations'){
  if(matchingLocations(rows,row,previous?.[idField]).length)return 'A matching location already exists. Edit that record instead.';
  const lat=row.lat,lng=row.lng;
  if((lat!=null||lng!=null)&&(!Number.isFinite(lat)||!Number.isFinite(lng)||Math.abs(lat)>90||Math.abs(lng)>180||(lat===0&&lng===0)))return 'Enter both valid coordinates, or leave both blank.';
  if(row.is_published&&!previous?.is_published){
   if(lat==null||lng==null||!row.district?.trim())return 'Verify district and coordinates before publishing.';
   if(['destination','village'].includes(row.kind)&&(!row.summary?.trim()||!row.best_season?.trim()))return 'Add an English summary and best travel months before publishing.';
  }
 }
 if(row.color&&!/^#[0-9a-f]{6}$/i.test(row.color))return 'Use a valid six-digit hex colour.';
 return null;
}
export const SITE_PRESETS={blue:{label:'Himalayan Blue',primary:'#075985',dark:'#0b3b5c',soft:'#e6f1f8',paper:'#f5f8fa'},forest:{label:'Forest Green',primary:'#245b43',dark:'#173b2b',soft:'#e7f2e9',paper:'#f6f8f4'},navy:{label:'Classic Navy',primary:'#23456b',dark:'#142b45',soft:'#e9eff6',paper:'#f7f9fc'}};
export const normalizeSitePreset=v=>Object.hasOwn(SITE_PRESETS,v)?v:'blue';
