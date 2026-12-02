// Non-persistent payroll planning arithmetic. No entitlement, deduction or payment rules inferred.
// All values are integer paise; reject invalid and unsafe inputs before summing.
export function parseRupees(value) {
  if(typeof value!=='string'||!/^(?:0|[1-9]\d{0,7})(?:\.\d{1,2})?$/.test(value.trim()))return null;
  const [whole,fraction='']=value.trim().split('.');
  return Number(whole)*100+Number(fraction.padEnd(2,'0'));
}
export function previewPayroll({basic,allowances,incentives,deductions}) {
  const parts=[basic,allowances,incentives,deductions].map(parseRupees);
  if(parts.some(v=>v===null))return {ok:false,error:'invalid_amount'};
  const gross=parts[0]+parts[1]+parts[2];
  if(parts[3]>gross)return {ok:false,error:'deductions_exceed_gross'};
  return {ok:true,grossPaise:gross,deductionsPaise:parts[3],netPaise:gross-parts[3]};
}
