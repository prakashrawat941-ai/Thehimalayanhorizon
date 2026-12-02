// Counts are limited to records visible under caller RLS, not audited company totals.
export async function loadBusinessSnapshot(db,role){
 if(role!=='founder')return null;
 const head={count:'exact',head:true};
 const queries=[
 ['homestayRequests',()=>db.from('booking_requests').select('id',head).eq('kind','homestay')],
 ['cabBookings',()=>db.from('cab_bookings').select('id',head)],
 ['pendingPartners',()=>db.from('partners').select('id',head).eq('status','pending')],
 ['approvedPartners',()=>db.from('partners').select('id',head).eq('status','approved')],
 ['activeOffices',()=>db.from('offices').select('id',head).eq('status','active')],
 ['openApprovals',()=>db.from('approval_requests').select('id',head).in('status',['pending_ceo','pending_founder'])]
 ];
 const pairs=await Promise.all(queries.map(async ([key,query])=>{
  try{const {count,error}=await query();return [key,!error&&Number.isSafeInteger(count)&&count>=0?count:null];}
  catch{return [key,null];}
 }));
 return Object.fromEntries(pairs);
}
