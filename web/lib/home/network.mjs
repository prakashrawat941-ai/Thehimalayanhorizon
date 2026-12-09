export function validCoordinates(p) {
  return p && typeof p.lat === 'number' && typeof p.lng === 'number' &&
    Number.isFinite(p.lat) && Number.isFinite(p.lng) && Math.abs(p.lat) <= 90 &&
    Math.abs(p.lng) <= 180 && !(p.lat === 0 && p.lng === 0);
}
export function buildNetworkPoints({locations=[],stays=[],workspaces=[],tours=[],rides=[],directory=[],pick,L,listingSlug}) {
  const publicPlaces = locations.filter(l => l.is_published === true && validCoordinates(l));
  const byId = new Map(publicPlaces.map(l => [l.id,l]));
  const result = publicPlaces.filter(l => l.kind !== 'transport_hub').map(l => ({
    id:'plan:'+l.id, kind:'service', service:'planner', name:pick(l,'name'),
    sub:L('Destination area • trip planning','गंतव्य क्षेत्र • यात्रा योजना'),
    lat:l.lat,lng:l.lng,href:'/destinations/'+encodeURIComponent(l.slug),plan:'/plan?place='+encodeURIComponent(l.slug),approximate:true
  }));
  const listingKinds=[['homestay',stays,'name','/homestays/',L('Homestay','होमस्टे')],['workspace',workspaces,'name','/workspaces/',L('Workation','वर्केशन')],['village_tour',tours,'title','/village-tours/',L('Village tour','गाँव की सैर')]];
  for(const [service,rows,key,route,label] of listingKinds) for(const r of rows) {
    const loc=byId.get(r.location_id); if(!loc || r.status!=='approved' || !r[key]) continue;
    result.push({id:service+':'+r.id,kind:'service',service,name:r[key],sub:label+' · '+L('Area location: ','क्षेत्र: ')+pick(loc,'name'),lat:loc.lat,lng:loc.lng,href:route+listingSlug(r[key],r.id),approximate:true});
  }
  for(const ride of rides) {
    for(const [side,loc] of [['from',ride.from_place||ride.from_location],['to',ride.to_place||ride.to_location]]) {
      if(!validCoordinates(loc))continue;
      result.push({id:'ride:'+ride.id+':'+side,kind:'service',service:'cab',name:pick(loc,'name'),sub:L('Published ride today • check seats','आज की प्रकाशित राइड • सीट जाँचें'),lat:loc.lat,lng:loc.lng,href:'/cab',approximate:true});
    }
  }
  for(const row of directory) {
    if(!['office','partner'].includes(row.kind)||!validCoordinates(row)||!row.public_id||!row.name)continue;
    result.push({id:row.public_id,kind:row.kind,name:row.name,sub:row.area||'',lat:row.lat,lng:row.lng,href:row.kind==='office'?'/our-office':row.location_slug?'/destinations/'+encodeURIComponent(row.location_slug):'/contact',categories:Array.isArray(row.categories)?row.categories:[],approximate:row.kind==='partner'});
  }
  return [...new Map(result.map(p=>[p.id,p])).values()];
}

// Story links must remain usable even when the staging catalogue is empty.
export function publishedPlaceHref(locations, slug) {
  return locations.some(l => l.is_published === true && l.slug === slug)
    ? '/destinations/' + encodeURIComponent(slug) : '/destinations';
}
