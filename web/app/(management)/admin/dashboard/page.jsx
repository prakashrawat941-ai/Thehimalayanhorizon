import {redirect} from 'next/navigation';
import {requireAdmin} from '@/lib/admin';
export default async function Dashboard(){await requireAdmin('/admin/dashboard');redirect('/admin');}
