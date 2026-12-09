import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { getT } from '@/lib/i18n/server';
export const metadata={title:'Admin access',robots:{index:false,follow:false}};
export default async function AdminAccess(){
 const session=await getSession();
 if(!session.user)redirect('/login?next=%2Fadmin');
 if(session.roles?.admin)redirect('/admin');
 const {L}=await getT();
 return <div className="page narrow"><section className="panel stack"><h1>{L('Admin access required','एडमिन अनुमति आवश्यक')}</h1><p>{L('You are signed in, but this account does not have website administrator permission. Use your authorized admin account or contact the Founder to request access.','आप लॉगिन हैं, लेकिन इस खाते को एडमिन अनुमति नहीं है। अधिकृत एडमिन खाते का उपयोग करें या Founder से अनुमति लें।')}</p><div className="row-actions"><form action="/auth/signout" method="post"><button type="submit" className="btn">{L('Sign out and switch account','लॉगआउट करके खाता बदलें')}</button></form><Link className="btn btn-ghost" href="/leadership">{L('Leadership sign in','लीडरशिप लॉगिन')}</Link><Link className="btn btn-ghost" href="/account">{L('My account','मेरा खाता')}</Link></div></section></div>
}
