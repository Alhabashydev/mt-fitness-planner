import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { LineChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts';
import toast from 'react-hot-toast';
import { useState } from 'react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input, Label } from '../components/ui/Input';
import { fitnessApi } from '../services/fitness';
import { dateShort } from '../lib/format';

export default function Measurements() {
  const queryClient = useQueryClient();
  const { data = [] } = useQuery({ queryKey: ['measurements'], queryFn: fitnessApi.measurements });
  const [form, setForm] = useState({ chestCm: '', waistCm: '', armsCm: '', shouldersCm: '', thighsCm: '', hipsCm: '', neckCm: '', bodyFatPercent: '' });
  const add = useMutation({ mutationFn: () => fitnessApi.addMeasurement({ date: new Date().toISOString(), ...Object.fromEntries(Object.entries(form).filter(([, v]) => v !== '').map(([k, v]) => [k, Number(v)])) }), onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['measurements'] }); toast.success('Measurements added'); } });
  const chart = data.map((entry) => ({ date: dateShort(entry.date), waist: entry.waistCm, chest: entry.chestCm, arms: entry.armsCm }));

  return (
    <div className="space-y-5">
      <div><h1 className="text-3xl font-black">Body Measurements</h1><p className="mt-1 text-sm text-zinc-400">Track chest, waist, arms, shoulders, thighs, hips, neck, and body fat.</p></div>
      <div className="grid gap-4 xl:grid-cols-[1fr_420px]">
        <Card className="h-[360px]"><ResponsiveContainer width="100%" height="100%"><LineChart data={chart}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.08)" /><XAxis dataKey="date" stroke="rgba(255,255,255,.35)" /><YAxis stroke="rgba(255,255,255,.35)" /><Tooltip contentStyle={{ background: '#090909', border: '1px solid rgba(255,255,255,.12)', borderRadius: 16 }} /><Line type="monotone" dataKey="waist" stroke="currentColor" /><Line type="monotone" dataKey="chest" stroke="currentColor" /><Line type="monotone" dataKey="arms" stroke="currentColor" /></LineChart></ResponsiveContainer></Card>
        <Card><h2 className="mb-4 text-xl font-bold">Add measurements</h2><div className="grid grid-cols-2 gap-3">{Object.keys(form).map((key) => <div key={key}><Label>{key.replace('Cm', ' cm').replace('bodyFatPercent', 'body fat %')}</Label><Input type="number" value={(form as any)[key]} onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))} /></div>)}</div><Button className="mt-4" onClick={() => add.mutate()}>Save Measurements</Button></Card>
      </div>
      <Card><h2 className="mb-4 text-xl font-bold">History</h2><div className="space-y-2">{data.slice().reverse().map((entry) => <div key={entry.id} className="rounded-2xl border border-white/10 bg-black/30 p-3 text-sm"><div className="font-bold">{dateShort(entry.date)}</div><div className="mt-1 text-zinc-400">Chest {entry.chestCm ?? '-'} · Waist {entry.waistCm ?? '-'} · Arms {entry.armsCm ?? '-'} · Body fat {entry.bodyFatPercent ?? '-'}%</div></div>)}</div></Card>
    </div>
  );
}
