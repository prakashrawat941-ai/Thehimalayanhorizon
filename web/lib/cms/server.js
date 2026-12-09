import {createClient,publicDb} from '@/lib/supabase/server';
import {NextResponse} from 'next/server';
import {visibleContent} from './homepage.mjs';
export async function cmsAdmin(){
 const db=await createClient();
 const {data:{user},error}=await db.auth.getUser();if(error||!user)return {status:401};
 const {data:profile,error:profileError}=await db.from('profiles').select('role').eq('id',user.id).maybeSingle();
 if(profileError||profile?.role!=='admin')return {status:403};
 const {data:mfa,error:mfaError}=await db.auth.mfa.getAuthenticatorAssuranceLevel();
 if(mfaError||mfa?.currentLevel!=='aal2')return {status:403};
 return {db,user,status:200};
}
export const json=(data,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'private, no-store, max-age=0'}});
export function sameOrigin(req){const origin=req.headers.get('origin');return !!origin&&origin===new URL(req.url).origin;}
export async function readHomepage(){
 const {data,error}=await publicDb().from('homepage_content').select('*').eq('active',true).order('priority').limit(500);
 if(error){console.error('[homepage CMS]',error.message);return {rows:[],unavailable:true};}
 return {rows:visibleContent(data??[]),unavailable:false};
}
