import { notFound } from 'next/navigation';
import { SUPABASE_URL } from '@/lib/config';
import { requireManagement } from '@/lib/management/guard';

export async function requireDesignLab() {
  if (process.env.THH_DESIGN_LAB !== '1'
    || process.env.VERCEL_ENV !== 'preview'
    || SUPABASE_URL !== 'https://gboxcnxgdkcewstkxogt.supabase.co') notFound();

  const { mfaNeeded } = await requireManagement('founder', '/design-lab');
  if (mfaNeeded) notFound();
}
