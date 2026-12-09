import {cmsAdmin,json} from '@/lib/cms/server';
import {MODULES} from '@/lib/cms/homepage.mjs';
export const dynamic='force-dynamic';
export async function GET(){
 const a=await cmsAdmin();if(a.status!==200)return json({error:'Admin MFA required.'},a.status);
 const storage=a.db.storage.from('homepage-media');
 const specs=[['homepage_content','id,title,media_url'],['home_sections','id,kind,image_url,data'],['locations','id,name,image_url,gallery'],['themes','id,name,image_url'],['itineraries','id,title,image_url'],['site_settings','key,value']];
 const results=await Promise.all(specs.map(([table,cols])=>a.db.from(table).select(cols).limit(1000)));
 const lists=await Promise.all(Object.keys(MODULES).map(async kind=>({kind,result:await storage.list(kind,{limit:1000})})));
 if(lists.some(x=>x.result.error))return json({error:'Media inventory unavailable.'},503);
 const partial=results.some(x=>x.error||x.data?.length===1000)||lists.some(x=>x.result.data?.length===1000);
 const files=lists.flatMap(({kind,result})=>(result.data||[]).filter(x=>x.id).map(x=>{const path=kind+'/'+x.name;const url=storage.getPublicUrl(path).data.publicUrl;const references=results.flatMap((r,i)=>(r.data||[]).filter(row=>JSON.stringify(row).includes(url)).map(row=>({table:specs[i][0],label:row.title||row.name||row.kind||row.key||row.id})));return {path,url,bytes:x.metadata?.size??null,references};}));
 return json({files,partial});
}
