// Finance request register uses the existing approval engine and caller-scoped RLS.
async function loadRequests(db,categories){
 if(!categories.length)return {connected:false,rows:[],truncated:false};
 try{
   const {data,error}=await db.from('approval_requests')
   .select('public_id,category,title,amount_paise,status,submitted_at,requires_founder,execution_result')
   .in('category',categories).order('submitted_at',{ascending:false}).order('id',{ascending:false}).limit(51);
   if(error||!Array.isArray(data))return {connected:false,rows:[],truncated:false};
   return {connected:true,truncated:data.length>50,rows:data.slice(0,50).map(({execution_result,...row})=>({...row,recordOnly:execution_result?.recorded===true}))};
 }catch{return {connected:false,rows:[],truncated:false};}
}

export function loadCapitalRequests(db,role){
 return loadRequests(db,role==='founder'?['expenditure','investment']:role==='ceo'?['expenditure']:[]);
}
export function loadMarketingRequests(db,role){
 return loadRequests(db,['founder','co_founder'].includes(role)?['marketing']:[]);
}
