import {describe,it,expect} from 'vitest';
import {upcomingMonths,monthlyRecommendations} from '../lib/home/season';
describe('rolling month recommendations',()=>{
 it('rolls across year boundary',()=>expect(upcomingMonths(Date.UTC(2026,11,9)).map(m=>m.key)).toEqual(['2026-12','2027-01','2027-02','2027-03']));
 it('uses India midnight',()=>expect(upcomingMonths(Date.UTC(2026,11,31,18,30))[0].key).toBe('2027-01'));
 it('filters unpublished, non-destination and nonmatching records',()=>{const base={kind:'destination',is_published:true,best_season:'December–March'};const m=monthlyRecommendations([{...base,id:'yes'},{...base,id:'hidden',is_published:false},{...base,id:'hub',kind:'transport_hub'},{...base,id:'summer',best_season:'May–June'}],Date.UTC(2026,11,9));expect(m.every(x=>x.places.length===1&&x.places[0].id==='yes')).toBe(true)});
 it('does not invent matches for empty metadata',()=>expect(monthlyRecommendations([{kind:'destination',is_published:true,best_season:''}],Date.UTC(2026,11,9)).every(x=>x.places.length===0)).toBe(true));
});
