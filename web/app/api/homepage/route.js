import {readHomepage,json} from '@/lib/cms/server';
export const dynamic='force-dynamic';
export async function GET(){const result=await readHomepage();return json(result,result.unavailable?503:200);}
