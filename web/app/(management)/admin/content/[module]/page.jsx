import {notFound} from 'next/navigation';
import {requireAdmin} from '@/lib/admin';
import {isKind,MODULES} from '@/lib/cms/homepage.mjs';
import Mfa from '@/app/(management)/management/Mfa';
import {getT} from '@/lib/i18n/server';
import {MediaInventory} from '@/components/admin/MediaInventory';
import {HomepageEditor} from '@/components/admin/HomepageEditor';
import '@/app/home-cms.css';
export default async function Content({params}){
 const {module}=await params;if(!isKind(module))notFound();
 const {db}=await requireAdmin('/admin/content/'+module);
 const {lang}=await getT();const {data,error}=await db.auth.mfa.getAuthenticatorAssuranceLevel();
 if(error||data?.currentLevel!=='aal2')return <Mfa lang={lang}/>;
 const {data:rows,error:loadError}=await db.from('homepage_content').select('*').eq('kind',module).order('priority').limit(500);
 return <><div className="ds-head"><div><h1>{MODULES[module]}</h1><p>Draft, preview and publish directly to the homepage.</p></div></div>{loadError?<p role="alert">Content unavailable. Please reload.</p>:<HomepageEditor key={module} kind={module} initialRows={rows??[]}/>} {module==='gallery'?<MediaInventory/>:null}</>;
}
