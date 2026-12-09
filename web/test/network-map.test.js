import {describe,it,expect} from 'vitest';
import {buildNetworkPoints,validCoordinates,publishedPlaceHref} from '../lib/home/network.mjs';
const pick=(r,k)=>r[k],L=(en)=>en,listingSlug=(n,id)=>n+'-'+id;
const make=(data)=>buildNetworkPoints({pick,L,listingSlug,...data});
describe('network publication rules',()=>{
 it('rejects missing, invalid and zero coordinates',()=>{for(const p of [null,{lat:0,lng:0},{lat:'29',lng:79},{lat:91,lng:80},{lat:29,lng:Infinity}])expect(validCoordinates(p)).toBeFalsy()});
 it('never invents locations in an empty database',()=>expect(make({})).toEqual([]));
 it('only maps published destinations and approved listings',()=>{const location={id:'a',slug:'almora',name:'Almora',lat:29.6,lng:79.6,is_published:true,kind:'destination'};const points=make({locations:[location,{...location,id:'b',is_published:false}],stays:[{id:'one',name:'Stay',location_id:'a',status:'approved'},{id:'two',name:'Hidden',location_id:'b',status:'approved'},{id:'three',name:'Pending',location_id:'a',status:'pending'}]});expect(points.map(p=>p.id)).toEqual(['plan:a','homestay:one']);expect(points[1].approximate).toBe(true)});
 it('keeps approved directory output only and deduplicates',()=>{const p={public_id:'office:1',kind:'office',name:'Office',lat:29,lng:79};expect(make({directory:[p,p,{...p,public_id:'bad',kind:'private'}]})).toHaveLength(1)});
});

it('keeps story links safe for empty and unpublished catalogues',()=>{
 expect(publishedPlaceHref([], 'almora')).toBe('/destinations');
 expect(publishedPlaceHref([{slug:'almora',is_published:false}], 'almora')).toBe('/destinations');
 expect(publishedPlaceHref([{slug:'almora',is_published:true}], 'almora')).toBe('/destinations/almora');
});
