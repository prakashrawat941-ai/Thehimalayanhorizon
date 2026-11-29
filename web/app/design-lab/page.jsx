import { requireDesignLab } from '@/lib/foundation/design-lab';
import DesignLab from './DesignLab';
import './lab.css';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Design Lab',
  robots: { index: false, follow: false },
};

export default async function DesignLabPage() {
  await requireDesignLab();
  return <DesignLab />;
}
