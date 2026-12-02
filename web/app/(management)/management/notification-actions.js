'use server';
import {revalidatePath} from 'next/cache';
import {requireManagement} from '@/lib/management/guard';
const paths={founder:'/founder/notifications',ceo:'/ceo/notifications',co_founder:'/co-founder/notifications',employee:'/employee'};
const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export async function markManagementNotificationRead(role,id){
 if(!Object.hasOwn(paths,role)||typeof id!=='string'||!uuid.test(id))return {ok:false};
 const {db,user,mfaNeeded}=await requireManagement(role,paths[role]);
 if(mfaNeeded)return {ok:false};
 // Own row only; preserve the original read timestamp on retry.
 const {error}=await db.from('notifications').update({read_at:new Date().toISOString()}).eq('id',id).eq('user_id',user.id).is('read_at',null);
 if(error)return {ok:false};
 const {data,error:readError}=await db.from('notifications').select('read_at').eq('id',id).eq('user_id',user.id).maybeSingle();
 if(readError||!data?.read_at)return {ok:false};
 revalidatePath(paths[role]);
 return {ok:true};
}
