'use server';
import {requireUser} from '@/lib/account';
import {requireManagement} from '@/lib/management/guard';
import {workspaceForRole} from '@/lib/management/permissions';

const UUID=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const enabled=()=>process.env.THH_DIGITAL_ID_APPLICATION==='enabled';
const unavailable=()=>({ok:false,status:'unavailable'});

export async function checkOwnDigitalId(reference){
 if(!enabled()||typeof reference!=='string'||!UUID.test(reference))return unavailable();
 try{
  const ctx=await requireUser('/management/digital-id');
  const {data:member,error}=await ctx.db.from('management_members').select('role').eq('user_id',ctx.user.id).maybeSingle();
  if(error||!workspaceForRole(member?.role))return unavailable();
  const verified=await requireManagement(member.role,'/management/digital-id');
  if(verified.mfaNeeded||!verified.user.email_confirmed_at)return unavailable();
  const {data,error:statusError}=await verified.db.rpc('my_digital_id');
  if(statusError||data?.status!=='issued'||typeof data.approvalId!=='string')return unavailable();
  const {data:request,error:lookupError}=await verified.db.from('approval_requests').select('id')
    .eq('requester_id',verified.user.id).eq('category','digital_id').eq('public_id',data.approvalId).maybeSingle();
  if(lookupError||request?.id!==reference)return unavailable();
  return {ok:true,status:'issued',checkedAt:new Date().toISOString()};
 }catch{return unavailable();}
}

async function verifyReference(db,reference){
 const {data,error}=await db.rpc('digital_id_verify_internal',{p_approval_id:reference});
 if(error||!['valid','revoked','invalidated','not_found'].includes(data?.status))return unavailable();
 const identity=data.status==='valid'&&data.identity?{
   fullName:data.identity.fullName,employeeId:data.identity.employeeId,designation:data.identity.designation
 }:null;
 if(data.status==='valid'&&!identity)return unavailable();
 return {ok:true,status:data.status,identity,checkedAt:new Date().toISOString()};
}

export async function verifyDigitalId(reference){
 if(!enabled()||typeof reference!=='string'||!UUID.test(reference))return unavailable();
 try{
  const {db,mfaNeeded}=await requireManagement('founder','/founder/access');
  if(mfaNeeded)return unavailable();
  return await verifyReference(db,reference);
 }catch{return unavailable();}
}

export async function revokeDigitalId(reference,reason){
 if(!enabled()||typeof reference!=='string'||!UUID.test(reference)||typeof reason!=='string'||reason.trim().length<3||reason.trim().length>500)return unavailable();
 try{
  const {db,mfaNeeded}=await requireManagement('founder','/founder/access');
  if(mfaNeeded)return unavailable();
  const {error}=await db.rpc('digital_id_revoke',{p_approval_id:reference,p_reason:reason.trim()});
  if(error)return unavailable();
  return await verifyReference(db,reference);
 }catch{return unavailable();}
}
