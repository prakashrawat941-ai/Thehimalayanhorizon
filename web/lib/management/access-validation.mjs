// Pure input and identity checks shared by server guards and regression tests.
// These do not replace role checks, MFA, RLS or RPC authorization.
const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const clean = value => typeof value==='string' ? value.trim() : '';
export function parseManagementDecision(input) {
  if(!input || typeof input!=='object') return null;
  const id=clean(input.id),action=clean(input.action),note=clean(input.note);
  if(!UUID.test(id)||!['approved','returned','completed'].includes(action)||note.length<1||note.length>500)return null;
  return {id,action,note};
}
export function isActiveManagementIdentity(identity,role) {
  return ['founder','ceo','co_founder','employee'].includes(role) &&
    identity?.role===role && identity.access_status==='active' &&
    ['active','on_leave'].includes(identity.employment_status);
}
