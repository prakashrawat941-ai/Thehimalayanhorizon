import {describe,it,expect} from 'vitest';
import {catalogueMatches,catalogueFields} from '../lib/cms/location-match.mjs';
import {monthlyRecommendations} from '../lib/home/season';
describe('location catalogue',()=>{
 it('matches English, Hindi and aliases, excludes inactive',()=>{const p={id:'a',name:'Almora',name_hi:'अल्मोड़ा',aliases:['Almora town'],is_active:true};expect(catalogueMatches([p,{...p,id:'b',is_active:false}],'Almora town').map(r=>r.id)).toEqual(['a']);expect(catalogueMatches([p],'अल्मोड़ा')).toHaveLength(1)});
 it('maps catalogue kinds to valid destination kinds without publishing',()=>{expect(catalogueFields({name:'Hub',kind:'hub',lat:29,lng:79})).toMatchObject({kind:'transport_hub',is_published:false,lat:29,lng:79});expect(catalogueFields({name:'City',kind:'city',lat:0,lng:0})).not.toHaveProperty('lat')});
 it('keeps all six eligible winter recommendations within the expanded limit',()=>{const places=Array.from({length:6},(_,i)=>({id:String(i),kind:'destination',is_published:true,best_season:'December–March',position:i}));expect(monthlyRecommendations(places,Date.UTC(2026,11,9)).map(m=>m.places.length)).toEqual([6,6,6,6]);});
});