// Read existing approved office records. No invented offices or staff locations.
export async function loadVillageOffices(db,role){
 if(!['founder','ceo'].includes(role))return {connected:false,rows:[],unassigned:0};
 async function all(query){
  const rows=[];for(let offset=0;;offset+=200){const {data,error}=await query().range(offset,offset+199);if(error||!Array.isArray(data))throw new Error('Office records unavailable');rows.push(...data);if(data.length<200)return rows;}
 }
 try{
  const [offices,employees,assignments]=await Promise.all([
    all(()=>db.from('offices').select('id,public_id,name,village,post,district,state,status').order('id')),
    all(()=>db.from('employees').select('id,employee_id,full_name,office_id,employment_status,access_status').eq('role','employee').order('id')),
    all(()=>db.from('office_assignments').select('id,office_id,employee_id,starts_on,ends_on').order('id'))
  ]);
  const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(x=>[x.type,x.value]));
  const today=[p.year,p.month,p.day].join('-');
  const activeAssignments=assignments.filter(a=>a.starts_on<=today&&(!a.ends_on||a.ends_on>=today));
  const allocated=new Set();
  const rows=offices.map(o=>{
    const ids=new Set(activeAssignments.filter(a=>a.office_id===o.id).map(a=>a.employee_id));
    const staff=employees.filter(e=>ids.has(e.id)||e.office_id===o.id).map(e=>{allocated.add(e.id);return {employeeId:e.employee_id,name:e.full_name,employment:e.employment_status,access:e.access_status}});
    return {...o,staff};
  });
  return {connected:true,rows,unassigned:employees.filter(e=>!allocated.has(e.id)).length,today};
 }catch{return {connected:false,rows:[],unassigned:null};}
}
