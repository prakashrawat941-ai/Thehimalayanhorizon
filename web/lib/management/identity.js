// Reuse the canonical employee identity. No client-generated or role-derived IDs.
export async function loadEmployeeIdentity(db,userId) {
  try {
    const {data,error}=await db.from('employees').select('employee_id,full_name,designation,office_label,access_status').eq('user_id',userId).maybeSingle();
    return {identity:error?null:data, unavailable:Boolean(error)};
  } catch { return {identity:null,unavailable:true}; }
}
export async function loadEmployeeCodes(db) {
  try {
    // Founder-only caller, with RLS on the existing employees table.
    const codes=new Map();
    for(let from=0;;from+=200) {
      const {data,error}=await db.from('employees').select('user_id,employee_id').not('user_id','is',null).order('id').range(from,from+199);
      if(error) return {codes:new Map(),unavailable:true};
      for(const row of data||[]) codes.set(row.user_id,row.employee_id);
      if(!data||data.length<200) break;
    }
    return {codes,unavailable:false};
  } catch { return {codes:new Map(),unavailable:true}; }
}
export function attachEmployeeCodes(members,codes) {
  return members.map(member=>({...member,employeeId:codes.get(member.userId)||null}));
}
