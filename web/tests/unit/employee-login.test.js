import {describe,it,expect} from 'vitest';
import {normalizeEmployeeId,employeeLoginPath,validEmployeeLoginRecord,employeeIdLoginEnabled} from '../../lib/management/employee-login.js';
describe('employee ID login boundary',()=>{
 it('normalizes only canonical permanent IDs',()=>{
  expect(normalizeEmployeeId(' thh-emp-0001 ')).toBe('THH-EMP-0001');
  for(const invalid of ['user@example.com','THH-EMP-1','THG-EMP-0001',null,'THH-EMP-0001%']) expect(normalizeEmployeeId(invalid)).toBeNull();
 });
 it('keeps first-issue ID separate from current workspace',()=>{
  expect(employeeLoginPath('founder')).toBe('/founder');
  expect(employeeLoginPath('employee')).toBe('/employee');
  expect(employeeLoginPath('co_founder')).toBe('/co-founder');
  expect(employeeLoginPath('ceo')).toBe('/ceo');
  for(const role of ['admin','coo','manager',null]) expect(employeeLoginPath(role)).toBeNull();
 });
 it('rejects inactive, revoked and unsupported identities',()=>{
  const active={user_id:'u',role:'employee',access_status:'active',employment_status:'active'};
  expect(validEmployeeLoginRecord(active)).toBe(true);
  expect(validEmployeeLoginRecord({...active,access_status:'revoked'})).toBe(false);
  expect(validEmployeeLoginRecord({...active,employment_status:'ended'})).toBe(false);
  expect(validEmployeeLoginRecord({...active,role:'manager'})).toBe(false);
  expect(validEmployeeLoginRecord(null)).toBe(false);
 });
 it('defaults to disabled unless the credential, opt-in and rate-limit gate are all configured',()=>{
  const env={THH_EMPLOYEE_ID_LOGIN:'enabled',THH_EMPLOYEE_ID_RATE_LIMIT_VERIFIED:'true',THH_EMPLOYEE_LOGIN_PERIMETER_VERIFIED:'true',SUPABASE_SERVICE_ROLE_KEY:'test-only',THH_EMPLOYEE_LOGIN_HMAC_KEY:'a'.repeat(64)};
  expect(employeeIdLoginEnabled(env)).toBe(true);
  for(const key of Object.keys(env)) expect(employeeIdLoginEnabled({...env,[key]:''})).toBe(false);
  expect(employeeIdLoginEnabled({...env,THH_EMPLOYEE_LOGIN_HMAC_KEY:'invalid'})).toBe(false);
  expect(employeeIdLoginEnabled({})).toBe(false);
 });
});
