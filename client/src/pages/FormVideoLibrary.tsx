import { useQuery } from '@tanstack/react-query';
import { Play, Search } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input, Select } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { Badge } from '../components/ui/Badge';
import { fitnessApi } from '../services/fitness';
import type { Exercise } from '../types';

export default function FormVideoLibrary() {
  const [q, setQ] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [selected, setSelected] = useState<Exercise | null>(null);
  const { data } = useQuery({ queryKey: ['videos', q, difficulty], queryFn: () => fitnessApi.exercises({ ...(q && { q }), ...(difficulty && { difficulty }) }) });

  return (
    <div className="space-y-5">
      <div><h1 className="text-3xl font-black">Form Video Library</h1><p className="mt-1 text-sm text-zinc-400">Mock video placeholders now, database-ready for real video URLs later.</p></div>
      <Card className="grid gap-3 md:grid-cols-[1fr_220px]"><div className="relative"><Search className="absolute left-4 top-3.5 text-zinc-500" size={16}/><Input className="pl-10" placeholder="Search videos" value={q} onChange={(e) => setQ(e.target.value)} /></div><Select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}><option value="">All difficulty</option><option value="BEGINNER">Beginner</option><option value="INTERMEDIATE">Intermediate</option><option value="ADVANCED">Advanced</option></Select></Card>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{data?.map((exercise) => <Card key={exercise.id} className="p-3"><div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04]"><img className="aspect-video w-full object-cover opacity-70" src={exercise.thumbnail} alt=""/><button onClick={() => setSelected(exercise)} className="absolute inset-0 grid place-items-center"><span className="grid h-14 w-14 place-items-center rounded-full bg-white text-black"><Play /></span></button></div><div className="p-2"><div className="mt-2 flex gap-2"><Badge>{exercise.category}</Badge><Badge>{exercise.equipment[0]}</Badge></div><h2 className="mt-3 text-lg font-bold">{exercise.name}</h2><p className="mt-1 line-clamp-2 text-sm text-zinc-400">{exercise.description}</p></div></Card>)}</div>
      <Modal open={Boolean(selected)} title={selected?.name ?? ''} onClose={() => setSelected(null)}>
        <div className="aspect-video overflow-hidden rounded-3xl border border-white/10 bg-black">{selected?.videoUrl ? <iframe className="h-full w-full" src={selected.videoUrl} title={selected.name} allowFullScreen /> : null}</div>
        <div className="mt-4 grid gap-3 md:grid-cols-3"><Button variant="ghost">Add to plan</Button><Button variant="ghost">Save favorite</Button><Button variant="ghost">Need form help</Button></div>
        <p className="mt-4 text-sm leading-6 text-zinc-400">{selected?.description}</p>
      </Modal>
    </div>
  );
}
