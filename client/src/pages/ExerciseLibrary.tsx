import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { Input, Select } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { fitnessApi } from '../services/fitness';
import type { Exercise } from '../types';
import { difficultyLabel } from '../lib/format';

const categories = ['Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps', 'Legs', 'Glutes', 'Core', 'Cardio', 'Full Body'];
const equipment = ['Bodyweight', 'Dumbbells', 'Barbell', 'Machine', 'Cable', 'Kettlebell', 'Resistance Band'];

export default function ExerciseLibrary() {
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [equip, setEquip] = useState('');
  const [selected, setSelected] = useState<Exercise | null>(null);
  const { data } = useQuery({ queryKey: ['exercises', q, category, equip], queryFn: () => fitnessApi.exercises({ ...(q && { q }), ...(category && { category }), ...(equip && { equipment: equip }) }) });

  return (
    <div className="space-y-5">
      <div><h1 className="text-3xl font-black">Exercise Library</h1><p className="mt-1 text-sm text-zinc-400">Instructions, mistakes, safety tips, beginner cues, and form videos.</p></div>
      <Card className="grid gap-3 md:grid-cols-[1fr_200px_220px]"><div className="relative"><Search className="absolute left-4 top-3.5 text-zinc-500" size={16}/><Input className="pl-10" placeholder="Search exercises" value={q} onChange={(e) => setQ(e.target.value)} /></div><Select value={category} onChange={(e) => setCategory(e.target.value)}><option value="">All categories</option>{categories.map((c) => <option key={c}>{c}</option>)}</Select><Select value={equip} onChange={(e) => setEquip(e.target.value)}><option value="">All equipment</option>{equipment.map((e) => <option key={e}>{e}</option>)}</Select></Card>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {data?.map((exercise) => <Card key={exercise.id} className="cursor-pointer transition hover:border-white/25" onClick={() => setSelected(exercise)}><div className="mb-3 flex gap-2"><Badge>{exercise.category}</Badge><Badge>{difficultyLabel[exercise.difficulty]}</Badge></div><h2 className="text-lg font-bold">{exercise.name}</h2><p className="mt-2 line-clamp-3 text-sm leading-6 text-zinc-400">{exercise.description}</p><div className="mt-4 flex flex-wrap gap-2">{exercise.equipment.map((x) => <Badge key={x}>{x}</Badge>)}</div></Card>)}
      </div>
      <Modal open={Boolean(selected)} title={selected?.name ?? ''} onClose={() => setSelected(null)}>
        <p className="text-sm leading-6 text-zinc-400">{selected?.description}</p>
        <div className="mt-4 grid gap-4 md:grid-cols-2"><Info title="Instructions" items={selected?.instructions} /><Info title="Common mistakes" items={selected?.commonMistakes} /><Info title="Safety tips" items={selected?.safetyTips} /><Info title="Beginner tips" items={selected?.beginnerTips} /></div>
      </Modal>
    </div>
  );
}

function Info({ title, items }: { title: string; items?: string[] }) {
  return <div className="rounded-2xl border border-white/10 bg-black/30 p-4"><h3 className="mb-2 font-bold">{title}</h3><ul className="space-y-2 text-sm text-zinc-400">{items?.map((item) => <li key={item}>• {item}</li>)}</ul></div>;
}
