'use server';
import { createHmac } from 'node:crypto';
import { createClient as createPrivilegedClient } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';
import { SUPABASE_URL } from '@/lib/config';
import { normalizeEmployeeId, validEmployeeLoginRecord, employeeLoginPath, employeeIdLoginEnabled } from '@/lib/management/employee-login';

const rejected=()=>({ok:false,message:'Sign-in failed. Check your credentials and try again.'});

export async function signInWithEmployeeId(form) {
  if (!employeeIdLoginEnabled() || !(form instanceof FormData)) return rejected();
  const id=normalizeEmployeeId(form.get('employee_id'));
  const password=form.get('password');
  if(!id || typeof password!=='string' || !password.length || password.length>1024) return rejected();
  let sessionClient;
  let signedIn=false;
  try {
    // This client is server-only and never creates a user session. It performs a narrowly scoped identity lookup.
    const directory=createPrivilegedClient(SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
    // Reject on limiter outage or exhaustion, before accessing any employee record.
    const digest=createHmac('sha256',Buffer.from(process.env.THH_EMPLOYEE_LOGIN_HMAC_KEY,'hex')).update(id).digest('hex');
    const {data:reserved,error:limitError}=await directory.rpc('employee_login_reserve_attempt',{p_id_hash:digest});
    if(limitError || reserved!==true) return rejected();
    const {data:row,error}=await directory.from('employees').select('user_id,role,access_status,employment_status').eq('employee_id',id).maybeSingle();
    if(error) return rejected();
    let email=null;
    if(validEmployeeLoginRecord(row)){
      const {data:authData,error:lookupError}=await directory.auth.admin.getUserById(row.user_id);
      const candidate=authData?.user;
      if(!lookupError && candidate?.email_confirmed_at && candidate.email && !(candidate.banned_until && Date.parse(candidate.banned_until)>Date.now())) email=candidate.email;
    }
    // Use the regular SSR auth client for password verification; never return the email or auth tokens.
    // A nonexistent identity still goes through Auth to reduce distinguishable responses.
    sessionClient=await createClient();
    const {data,error:loginError}=await sessionClient.auth.signInWithPassword({email:email||'unassigned-'+crypto.randomUUID()+'@invalid.example',password});
    if(loginError || !data?.user) return rejected();
    signedIn=true;
    if(!email || data.user.id!==row?.user_id || !data.user.email_confirmed_at){
      await sessionClient.auth.signOut({scope:'local'});return rejected();
    }
    const {data:member,error:memberError}=await sessionClient.from('management_members').select('role').eq('user_id',data.user.id).maybeSingle();
    const path=memberError?null:employeeLoginPath(member?.role);
    // Re-read the canonical identity after password authentication: access may have changed
    // between the first lookup and session creation.
    const {data:current,error:currentError}=await directory.from('employees')
      .select('user_id,role,access_status,employment_status')
      .eq('employee_id',id).maybeSingle();
    if(currentError || !validEmployeeLoginRecord(current) || current.user_id!==data.user.id
      || current.role!==row.role || !path || member.role!==current.role){
      await sessionClient.auth.signOut({scope:'local'});return rejected();
    }
    // Each destination rechecks the current membership and AAL2. Password success alone is insufficient.
    return {ok:true,path};
  } catch {
    if(signedIn && sessionClient) { try{await sessionClient.auth.signOut({scope:'local'});}catch{} }
    return rejected();
  }
}
