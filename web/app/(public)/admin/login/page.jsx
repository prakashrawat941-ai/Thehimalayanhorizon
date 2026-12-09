import {redirect} from 'next/navigation';
export const metadata={title:'Admin sign in',robots:{index:false,follow:false}};
export default function AdminLogin(){redirect('/login?next=%2Fadmin%2Fdashboard');}
