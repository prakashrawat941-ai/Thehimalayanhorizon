import { DashSkeleton } from '@/components/dash/DashStates';

export default function ManagementLoading() {
  return <DashSkeleton rows={5} label="Loading" />;
}
