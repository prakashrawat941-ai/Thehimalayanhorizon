import { workspaceForRole } from './permissions.js';

const SUPPORTED = new Set(['founder','ceo','co_founder','employee']);
export function normalizeEmployeeId(value) {
  const id=typeof value==='string'?value.trim().toUpperCase():'';
  return /^THH-(FDR|CEO|COF|COO|MGR|EMP)-[0-9]{4,20}$/.test(id)?id:null;
}
export function employeeLoginPath(role) {
  return SUPPORTED.has(role)?workspaceForRole(role):null;
}
export function validEmployeeLoginRecord(row) {
  return Boolean(row?.user_id && employeeLoginPath(row.role) && row.access_status==='active' && ['active','on_leave'].includes(row.employment_status));
}
export function employeeIdLoginEnabled(env=process.env) {
  // Explicit opt-in only after the branch's server credential and durable abuse controls are verified.
  return env.THH_EMPLOYEE_ID_LOGIN==='enabled' && env.THH_EMPLOYEE_ID_RATE_LIMIT_VERIFIED==='true' && env.THH_EMPLOYEE_LOGIN_PERIMETER_VERIFIED==='true' && Boolean(env.SUPABASE_SERVICE_ROLE_KEY) && /^[0-9a-f]{64}$/i.test(env.THH_EMPLOYEE_LOGIN_HMAC_KEY || '');
}
