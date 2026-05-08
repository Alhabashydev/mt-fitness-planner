import { useQuery } from '@tanstack/react-query';
import { Trophy } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { fitnessApi } from '../services/fitness';
import { dateShort } from '../lib/format';

export default function PersonalRecords() {
  const { data } = useQuery({ queryKey: ['prs'], queryFn: fitnessApi.records });
  return (
    <div className="space-y-5">
      <div><h1 className="text-3xl font-black">Personal Records</h1><p className="mt-1 text-sm text-zinc-400">PRs are created automatically when finished sessions beat your previous best.</p></div>
      {!data?.length && <EmptyState title="No PRs yet" text="Finish workouts and your best lifts will appear here." />}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{data?.map((record) => <Card key={record.id}><div className="mb-4 flex items-center justify-between"><Trophy/><Badge>{dateShort(record.achievedAt)}</Badge></div><h2 className="text-xl font-bold">{record.exercise?.name ?? record.type}</h2><p className="mt-2 text-3xl font-black">{record.value} <span className="text-base text-zinc-500">{record.unit}</span></p><p className="mt-2 text-sm text-zinc-500">{record.type.replaceAll('_', ' ')}</p></Card>)}</div>
    </div>
  );
}
