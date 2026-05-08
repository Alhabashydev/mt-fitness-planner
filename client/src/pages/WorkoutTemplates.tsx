import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Input, Select } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { fitnessApi } from '../services/fitness';
import type { WorkoutTemplate } from '../types';
import { difficultyLabel, goalLabel } from '../lib/format';

export default function WorkoutTemplates() {
  const queryClient = useQueryClient();
  const [q, setQ] = useState('');
  const [goal, setGoal] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [preview, setPreview] = useState<WorkoutTemplate | null>(null);
  const { data } = useQuery({ queryKey: ['templates', q, goal, difficulty], queryFn: () => fitnessApi.templates({ ...(q && { q }), ...(goal && { goal }), ...(difficulty && { difficulty }) }) });
  const useTemplate = useMutation({ mutationFn: fitnessApi.useTemplate, onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['plans'] }); toast.success('Template copied to your plans'); } });

  return (
    <div className="space-y-5">
      <div><h1 className="text-3xl font-black">Workout Templates</h1><p className="mt-1 text-sm text-zinc-400">Using a template creates a personal copy. Progress is never shared.</p></div>
      <Card className="grid gap-3 md:grid-cols-[1fr_220px_220px]"><div className="relative"><Search className="absolute left-4 top-3.5 text-zinc-500" size={16}/><Input className="pl-10" placeholder="Search templates" value={q} onChange={(e) => setQ(e.target.value)} /></div><Select value={goal} onChange={(e) => setGoal(e.target.value)}><option value="">All goals</option><option value="MUSCLE_GAIN">Muscle Gain</option><option value="FAT_LOSS">Fat Loss</option><option value="STRENGTH">Strength</option><option value="GENERAL_FITNESS">General Fitness</option></Select><Select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}><option value="">All levels</option><option value="BEGINNER">Beginner</option><option value="INTERMEDIATE">Intermediate</option><option value="ADVANCED">Advanced</option></Select></Card>
      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        {data?.map((template) => (
          <Card key={template.id}>
            <div className="mb-3 flex flex-wrap gap-2"><Badge>{goalLabel[template.goal]}</Badge><Badge>{difficultyLabel[template.difficulty]}</Badge><Badge>{template.daysPerWeek} days/week</Badge></div>
            <h2 className="text-xl font-bold">{template.name}</h2>
            <p className="mt-2 line-clamp-3 text-sm leading-6 text-zinc-400">{template.description}</p>
            <div className="mt-4 flex flex-wrap gap-2">{template.equipmentNeeded.slice(0, 4).map((item) => <Badge key={item}>{item}</Badge>)}</div>
            <div className="mt-5 flex gap-2"><Button onClick={() => useTemplate.mutate(template.id)}>Use Template</Button><Button variant="ghost" onClick={() => setPreview(template)}>Preview</Button></div>
          </Card>
        ))}
      </div>
      <Modal open={Boolean(preview)} title={preview?.name ?? 'Template'} onClose={() => setPreview(null)}>
        <p className="mb-4 text-sm text-zinc-400">{preview?.description}</p>
        <div className="space-y-4">{preview?.days.map((day) => <div key={day.id} className="rounded-2xl border border-white/10 bg-black/30 p-4"><h3 className="mb-3 font-bold">{day.name}</h3>{day.exercises.map((item) => <div key={item.id} className="flex justify-between border-t border-white/10 py-2 text-sm"><span>{item.exercise.name}</span><span className="text-zinc-500">{item.targetSets} × {item.targetReps}</span></div>)}</div>)}</div>
      </Modal>
    </div>
  );
}
