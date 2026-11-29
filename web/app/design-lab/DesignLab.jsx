'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ConfirmationDialog } from '@/components/foundation/Dialog';
import { ExpandableCard, ReducedMotionProvider } from '@/components/foundation/Motion';
import { DataTable } from '@/components/foundation/DataTable';
import { demoEmployeeSchema } from '@/lib/foundation/employee';
import { validateDemoEmployee } from './actions';

function LoadingDemo() {
  return <p role="status">Loading preview…</p>;
}

const CinematicHero = dynamic(() => import('@/components/foundation/CinematicHero'), { ssr: false, loading: LoadingDemo });
const RevenueChart = dynamic(() => import('@/components/foundation/RevenueChart'), { ssr: false, loading: LoadingDemo });
const TourismMap = dynamic(() => import('@/components/foundation/TourismMap'), { ssr: false, loading: LoadingDemo });

const columns = [
  { accessorKey: 'item', header: 'Work item' },
  { accessorKey: 'owner', header: 'Owner' },
  { accessorKey: 'status', header: 'Status' },
];
const work = [
  { item: 'Review village partner', owner: 'CEO', status: 'Waiting' },
  { item: 'Review July expenses', owner: 'Founder', status: 'Waiting' },
  { item: 'Publish destination guide', owner: 'Co-Founder', status: 'Draft' },
  { item: 'Review cab listing', owner: 'Admin', status: 'Approved' },
  { item: 'Complete arrival report', owner: 'Employee', status: 'Done' },
];
const revenue = [{ month: 'May', revenue: 22500 }, { month: 'Jun', revenue: 31400 }, { month: 'Jul', revenue: 32800 }];
const mockSeats = [{ number: 1, available: false }, { number: 2, available: true },
  { number: 3, available: true }, { number: 4, available: false }, { number: 5, available: true }];

function Section({ id, title, library, children }) {
  return <section id={id} className="thh-lab-section" aria-labelledby={id + '-title'}>
    <h2 id={id + '-title'}>{title}</h2>
    <p className="thh-lab-library">{library}</p>
    {children}
  </section>;
}

function SeatPreview() {
  const [selection, setSelection] = useState([]);
  const { data: seats, refetch, isFetching } = useQuery({
    queryKey: ['design-lab', 'mock-availability'],
    queryFn: async () => mockSeats,
  });
  return <>
    <h3>Almora to Binsar</h3>
    <button onClick={() => refetch()} disabled={isFetching}>{isFetching ? 'Refreshing…' : 'Refresh sample availability'}</button>
    <div className="thh-lab-seats" role="group" aria-label="Passenger seats">
      {(seats || []).map(({ number, available }) =>
        <button key={number} disabled={!available} aria-pressed={selection.includes(number)}
          onClick={() => setSelection((previous) => previous.includes(number)
            ? previous.filter((seat) => seat !== number) : [...previous, number])}>
          Seat {number}{available ? '' : ' · Unavailable'}
        </button>)}
    </div>
    <ConfirmationDialog title="Sample booking confirmed"
      description={`Sample ID THH-29112026-0001 · Seats ${selection.join(', ')}. No reservation was made.`}
      trigger={<button disabled={!selection.length}>Preview confirmation</button>} />
  </>;
}

function EmployeePreview() {
  const [result, setResult] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(demoEmployeeSchema),
    defaultValues: { name: '', office: '' },
  });

  async function submit(values) {
    setResult('');
    try {
      const response = await validateDemoEmployee(values);
      setResult(response.error || `Sample details validated for ${response.employee.name} in ${response.employee.office}.`);
    } catch {
      setResult('Validation unavailable. Sign in again if your session expired.');
    }
  }

  return <form className="thh-lab-form" noValidate onSubmit={handleSubmit(submit, () => setResult(''))}>
    <label htmlFor="lab-name">Employee name</label>
    <input id="lab-name" aria-invalid={!!errors.name} aria-describedby={errors.name ? 'lab-name-error' : undefined} {...register('name')} />
    {errors.name && <span id="lab-name-error" role="alert">{errors.name.message}</span>}
    <label htmlFor="lab-office">Village office</label>
    <select id="lab-office" aria-invalid={!!errors.office} aria-describedby={errors.office ? 'lab-office-error' : undefined} {...register('office')}>
      <option value="">Select an office</option><option>Surmoli</option><option>Almora</option>
    </select>
    {errors.office && <span id="lab-office-error" role="alert">{errors.office.message}</span>}
    <button disabled={isSubmitting}>Validate employee details</button>
    <p role="status">{result}</p>
  </form>;
}

export default function DesignLab() {
  const [dark, setDark] = useState(false);
  const [launch, setLaunch] = useState(false);
  const [map, setMap] = useState(false);
  const [chart, setChart] = useState(false);
  const [queryClient] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: false } } }));
  useEffect(() => () => queryClient.clear(), [queryClient]);
  useEffect(() => {
    if (!launch) return;
    const timer = setTimeout(() => setLaunch(false), 1600);
    return () => clearTimeout(timer);
  }, [launch]);

  return <QueryClientProvider client={queryClient}><ReducedMotionProvider>
    <div className="thh-lab" data-theme={dark ? 'dark' : 'light'}>
      <div className="thh-lab-heading">
        <div><h1>The Himalayan Horizon Design Lab</h1><p>Staging · All examples use mock data.</p></div>
        <button aria-pressed={dark} onClick={() => setDark((value) => !value)}>Dark theme</button>
      </div>
      <nav className="thh-lab-actions" aria-label="Design Lab sections">
        <a href="#homepage-demo">Homepage</a><a href="#booking-demo">Cabs</a><a href="#management-demo">Management</a><a href="#map-demo">Map</a>
      </nav>
      <Section id="homepage-demo" title="Homepage and app opening" library="React Bits for gradient text · GSAP for parallax and cab movement · Motion for expandable cards">
        <CinematicHero />
        <div className="thh-lab-cards">
          <ExpandableCard title="Binsar forest trails">Sample destination. Explore ridge trails and oak forest.</ExpandableCard>
          <ExpandableCard title="Kumaon village stay">Sample homestay. A village setting near Almora.</ExpandableCard>
        </div>
        <button disabled={launch} onClick={() => setLaunch(true)}>Play app opening preview</button>
        {launch && <div className="thh-lab-launch" role="status">Opening The Himalayan Horizon…</div>}
      </Section>
      <Section id="booking-demo" title="Cab booking and seat selection" library="TanStack Query for sample availability · shadcn/ui dialog adapted to existing CSS">
        <SeatPreview />
      </Section>
      <Section id="management-demo" title="Management work queue" library="TanStack Table for employee, partner and approval records">
        <DataTable columns={columns} data={work} caption="Sample management records" />
      </Section>
      <Section id="finance-demo" title="Revenue and commissions" library="Recharts for finance and operating reports">
        {chart ? <RevenueChart data={revenue} /> : <button onClick={() => setChart(true)}>Load sample revenue chart</button>}
      </Section>
      <Section id="employee-demo" title="Employee onboarding form" library="React Hook Form and Zod for client and server validation">
        <EmployeePreview />
      </Section>
      <Section id="map-demo" title="Uttarakhand tourism map" library="MapLibre GL JS for village, homestay and office markers">
        {map ? <TourismMap /> : <button onClick={() => setMap(true)}>Open sample tourism map</button>}
      </Section>
    </div>
  </ReducedMotionProvider></QueryClientProvider>;
}
