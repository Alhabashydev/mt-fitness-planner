import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { LineChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts';
import toast from 'react-hot-toast';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input, Label } from '../components/ui/Input';
import { StatCard } from '../components/ui/StatCard';
import { fitnessApi } from '../services/fitness';
import { dateShort, formatKg } from '../lib/format';
import { useState } from 'react';

export default function WeightTracker() {
  const queryClient = useQueryClient();
  const [weightKg, setWeightKg] = useState('');
  const [notes, setNotes] = useState('');
  const { data = [] } = useQuery({ queryKey: ['weight'], queryFn: fitnessApi.weight });
  const add = useMutation({ mutationFn: () => fitnessApi.addWeight({ weightKg: Number(weightKg), date: new Date().toISOString(), notes }), onSuccess: () => { setWeightKg(''); setNotes(''); queryClient.invalidateQueries({ queryKey: ['weight'] }); toast.success('Weight added'); } });
  const first = data[0]?.weightKg;
  const current = data.at(-1)?.weightKg;
  const highest = data.length ? Math.max(...data.map((e) => e.weightKg)) : undefined;
  const lowest = data.length ? Math.min(...data.map((e) => e.weightKg)) : undefined;
  const chart = data.map((entry) => ({ date: dateShort(entry.date), weight: entry.weightKg }));

  return (
    <div className="space-y-5">
      <div><h1 className="text-3xl font-black">Weight Tracker</h1><p className="mt-1 text-sm text-zinc-400">Track body weight with notes and chart progress.</p></div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4"><StatCard label="Starting" value={formatKg(first)} /><StatCard label="Current" value={formatKg(current)} /><StatCard label="Change" value={first && current ? formatKg(current - first) : '-'} /><StatCard label="Range" value={highest && lowest ? `${lowest} - ${highest} kg` : '-'} /></div>
      <div className="grid gap-4 xl:grid-cols-[1fr_360px]">
        <Card className="h-[360px]"><ResponsiveContainer width="100%" height="100%"><LineChart data={chart}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.08)" /><XAxis dataKey="date" stroke="rgba(255,255,255,.35)" /><YAxis stroke="rgba(255,255,255,.35)" domain={['dataMin - 1', 'dataMax + 1']} /><Tooltip contentStyle={{ background: '#090909', border: '1px solid rgba(255,255,255,.12)', borderRadius: 16 }} /><Line type="monotone" dataKey="weight" stroke="currentColor" strokeWidth={2} dot /></LineChart></ResponsiveContainer></Card>
        <Card><h2 className="mb-4 text-xl font-bold">Add entry</h2><div className="space-y-3"><div><Label>Weight kg</Label><Input type="number" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} /></div><div><Label>Notes</Label><Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional" /></div><Button disabled={!weightKg} onClick={() => add.mutate()}>Save Weight</Button></div></Card>
      </div>
      <Card><h2 className="mb-4 text-xl font-bold">Entries</h2><div className="space-y-2">{data.slice().reverse().map((entry) => <div key={entry.id} className="flex justify-between rounded-2xl border border-white/10 bg-black/30 p-3"><span>{dateShort(entry.date)}</span><span className="font-bold">{formatKg(entry.weightKg)}</span></div>)}</div></Card>
    </div>
  );
}
