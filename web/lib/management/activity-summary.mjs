// Factual monthly activity only, not a rating, rank or payroll calculation.
export function istPeriod(now=new Date()){
 const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).map(x=>[x.type,x.value]));
 return {from:p.year+'-'+p.month+'-01',through:p.year+'-'+p.month+'-'+p.day};
}
export function summarizeActivity(staff,work,{from,through}){
 const rows=staff.map(e=>({employeeId:e.employee_id,name:e.full_name,office:e.office_label||null,assigned:0,completed:0,open:0,overdue:0,attendanceDays:0,reportDays:0}));
 const lookup=new Map(staff.flatMap((e,i)=>e.user_id?[[e.user_id,{row:rows[i],attendance:new Set(),reports:new Set()}]]:[]));
 for(const w of work){
   if(typeof w.work_day!=='string'||w.work_day<from||w.work_day>through)continue;
   if(['task','email','operation'].includes(w.kind)){
     const target=lookup.get(w.assignee)?.row;if(!target)continue;
     target.assigned++;
     if(w.status==='completed')target.completed++;
     if(w.status==='open'){target.open++;if(w.due_date&&w.due_date<through)target.overdue++;}
   }else if(w.kind==='attendance'||w.kind==='report'){
     const target=lookup.get(w.owner_id);if(!target)continue;
     (w.kind==='attendance'?target.attendance:target.reports).add(w.work_day);
   }
 }
 for(const {row,attendance,reports} of lookup.values()){row.attendanceDays=attendance.size;row.reportDays=reports.size;}
 return rows;
}
// CSV is generated only from already-authorized, factual rows. Escape spreadsheet formulas.
export function activityCsv(rows,period){
 const cell=value=>{
  let s=String(value??'');
  if(/^[\s\uFEFF]*[=+@-]/.test(s)||/^[\t\r\n]/.test(s))s="'"+s;
  return '"'+s.replaceAll('"','""')+'"';
 };
 const keys=['employeeId','name','office','assigned','completed','open','overdue','attendanceDays','reportDays'];
 const header=['Period from (IST)','Period through (IST)','Employee ID','Name','Office','Tasks created in period','Current completed status','Current open status','Currently overdue open','Recorded check-in days','Recorded report days'];
 return [header.map(cell).join(','),...rows.map(row=>[period.from,period.through,...keys.map(k=>row[k])].map(cell).join(','))].join('\r\n')+'\r\n';
}
export async function loadActivitySummary(db,role,userId=null){
 const own=role==='employee';
 if(!['founder','ceo','employee'].includes(role)||(own&&typeof userId!=='string'))return {connected:false,rows:[]};
 const period=istPeriod();
 async function all(query){
   const rows=[];const size=200;
   for(let i=0;;i+=size){const {data,error}=await query().range(i,i+size-1);if(error||!Array.isArray(data))throw new Error('Activity unavailable');rows.push(...data);if(data.length<size)return rows;}
 }
 try{
 const [staff,work]=await Promise.all([
 all(()=>{let q=db.from('employees').select('user_id,employee_id,full_name,office_label').eq('role','employee');if(own)q=q.eq('user_id',userId);return q.order('employee_id');}),
 all(()=>{let q=db.from('management_work').select('id,kind,owner_id,assignee,status,work_day,due_date').in('kind',['task','email','operation','attendance','report']).gte('work_day',period.from).lte('work_day',period.through);if(own)q=q.or('owner_id.eq.'+userId+',assignee.eq.'+userId);return q.order('id');})
 ]);
 if(own&&(staff.length!==1||staff[0].user_id!==userId))return {connected:false,period,rows:[]};
 return {connected:true,period,rows:summarizeActivity(staff,work,period)};
 }catch{return {connected:false,period,rows:[]};}
}
