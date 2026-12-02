import {describe,it,expect,vi} from 'vitest';
import {attachEmployeeCodes,loadEmployeeIdentity,loadEmployeeCodes} from '../../lib/management/identity.js';
describe('canonical employee identity',()=>{
 it('keeps the same assigned ID regardless of role changes',()=>{
  const codes=new Map([['u','THH-EMP-0001']]);
  expect(attachEmployeeCodes([{userId:'u',role:'ceo'},{userId:'missing'}],codes)).toEqual([{userId:'u',role:'ceo',employeeId:'THH-EMP-0001'},{userId:'missing',employeeId:null}]);
 });
 it('restricts self lookup to the signed-in user ID',async()=>{
  const row={employee_id:'THH-EMP-0001'};
  const q={select:vi.fn().mockReturnThis(),eq:vi.fn().mockReturnThis(),maybeSingle:vi.fn().mockResolvedValue({data:row,error:null})};
  const db={from:vi.fn().mockReturnValue(q)};
  expect(await loadEmployeeIdentity(db,'u')).toEqual({identity:row,unavailable:false});
  expect(q.eq).toHaveBeenCalledWith('user_id','u');
 });
 it('does not invent identity on database error',async()=>{
  const db={from:()=>{throw new Error('unavailable')}};
  expect(await loadEmployeeIdentity(db,'u')).toEqual({identity:null,unavailable:true});
  expect(await loadEmployeeCodes(db)).toEqual({codes:new Map(),unavailable:true});
 });
});
