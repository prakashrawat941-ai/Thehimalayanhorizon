// Read canonical company records using the caller's existing RLS-protected client.
export async function loadWorkforceDirectory(db, role) {
  if (!['founder','ceo','co_founder'].includes(role)) return { connected:false, rows:[] };
  try {
    const rows=[];
    const size=200;
    for(let offset=0;;offset+=size){
      const {data,error}=await db.from('employees')
        .select('id,employee_id,full_name,designation,role,department_id,office_id,office_label,employment_status,access_status')
        .order('employee_id').range(offset,offset+size-1);
      if(error||!Array.isArray(data))return {connected:false,rows:[]};
      rows.push(...data);
      if(data.length<size)break;
    }
    const [departments,offices]=await Promise.all([
      db.from('departments').select('id,name,name_hi').order('id').limit(1000),
      db.from('offices').select('id,name').order('id').limit(1000)
    ]);
    if(departments.error||offices.error)return {connected:false,rows:[]};
    const dept=new Map((departments.data||[]).map(x=>[x.id,x]));
    const office=new Map((offices.data||[]).map(x=>[x.id,x.name]));
    return {connected:true,rows:rows.map(({id,department_id,office_id,...r})=>({...r,id,department:dept.get(department_id)?.name||null,departmentHi:dept.get(department_id)?.name_hi||null,office:office.get(office_id)||r.office_label||null}))};
  }catch{return {connected:false,rows:[]};}
}
