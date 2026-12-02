import assert from 'node:assert/strict';
import {test} from 'node:test';
import {parseManagementDecision,isActiveManagementIdentity} from '../../web/lib/management/access-validation.mjs';
const valid={id:'00000000-0000-0000-0000-000000000001',action:'approved',note:'Review complete'};
test('valid decisions and bounded, trimmed notes',()=>{
 for(const action of ['approved','returned','completed'])assert.deepEqual(parseManagementDecision({...valid,action}),{...valid,action});
 assert.equal(parseManagementDecision({...valid,note:'a'.repeat(500)}).note.length,500);
 assert.equal(parseManagementDecision({...valid,note:'  checked  '}).note,'checked');
});
test('malformed decisions fail closed',()=>{
 for(const patch of [{id:'invalid'},{action:'publish'},{note:''},{note:'  '},{note:'a'.repeat(501)},{note:123},{id:null},{action:['approved']}])assert.equal(parseManagementDecision({...valid,...patch}),null);
 assert.equal(parseManagementDecision(null),null);
});
test('active matching identity is required for each enabled corporate role',()=>{
 for(const role of ['founder','ceo','co_founder','employee']){
  const identity={role,access_status:'active',employment_status:'active'};
  assert.equal(isActiveManagementIdentity(identity,role),true);
  assert.equal(isActiveManagementIdentity({...identity,employment_status:'on_leave'},role),true);
  for(const access_status of ['suspended','revoked','pending',null])assert.equal(isActiveManagementIdentity({...identity,access_status},role),false);
  for(const employment_status of ['ended','invited',null])assert.equal(isActiveManagementIdentity({...identity,employment_status},role),false);
  assert.equal(isActiveManagementIdentity({...identity,role:'other'},role),false);
  assert.equal(isActiveManagementIdentity(null,role),false);
 }
 assert.equal(isActiveManagementIdentity({role:'manager',access_status:'active',employment_status:'active'},'manager'),false);
});
