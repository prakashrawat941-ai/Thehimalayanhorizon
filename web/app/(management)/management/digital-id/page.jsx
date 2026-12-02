import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/account';
import { requireManagement } from '@/lib/management/guard';
import { workspaceForRole } from '@/lib/management/permissions';
import { loadEmployeeIdentity } from '@/lib/management/identity';
import { getT } from '@/lib/i18n/server';
import Mfa from '../Mfa';
import { DigitalIdWallet } from '@/components/dash/management/DigitalIdWallet';
import '@/app/dash.css';

export const dynamic='force-dynamic';
export const metadata={title:'Private Digital ID wallet',robots:{index:false,follow:false}};
export default async function WalletPage(){
 const ctx=await requireUser('/management/digital-id');
 const {data:member,error}=await ctx.db.from('management_members').select('role').eq('user_id',ctx.user.id).maybeSingle();
 if(error)throw new Error('Management directory unavailable');
 const path=workspaceForRole(member?.role);
 if(!path)notFound();
 const {L,lang}=await getT();
 const verified=await requireManagement(member.role,'/management/digital-id');
 if(verified.mfaNeeded)return <Mfa lang={lang}/>;
 if(process.env.THH_DIGITAL_ID_APPLICATION!=='enabled'||!verified.user.email_confirmed_at)return <main className="container"><h1>{L('Digital ID unavailable','डिजिटल आईडी उपलब्ध नहीं')}</h1><Link href={path}>{L('Back to dashboard','डैशबोर्ड पर लौटें')}</Link></main>;
 const [{identity},status]=await Promise.all([loadEmployeeIdentity(verified.db,verified.user.id),verified.db.rpc('my_digital_id')]);
 let reference=null;
 if(!status.error&&status.data?.status==='issued'&&typeof status.data.approvalId==='string'){
   const {data,error:lookupError}=await verified.db.from('approval_requests').select('id').eq('category','digital_id').eq('requester_id',verified.user.id).eq('public_id',status.data.approvalId).maybeSingle();
   if(!lookupError)reference=data?.id||null;
 }
 return <main className="container stack">
   <Link href={path}>{L('Back to dashboard','डैशबोर्ड पर लौटें')}</Link>
   {identity?.access_status==='active'&&reference?<DigitalIdWallet identity={identity} reference={reference} lang={lang} initialStatus={status.data.status}/>:<p role="status">{L('No currently issued card could be confirmed.','जारी कार्ड की पुष्टि नहीं हुई।')}</p>}
 </main>;
}
