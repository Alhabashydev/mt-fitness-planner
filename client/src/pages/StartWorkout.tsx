import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Check, Clock, PlayCircle, Video } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Select } from '../components/ui/Input';
import { fitnessApi } from '../services/fitness';
import type { WorkoutDay } from '../types';

type LocalSet = { setNumber: number; reps: number; weightKg: number; restSec: number; completed: boolean };
type LocalExercise = { exerciseId: string; name: string; videoUrl?: string; order: number; sets: LocalSet[] };

export default function StartWorkout() {
  const { data: plans } = useQuery({ queryKey: ['plans'], queryFn: fitnessApi.plans });
  const [planId, setPlanId] = useState('');
  const [dayId, setDayId] = useState('');
  const [sessionId, setSessionId] = useState('');
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [timer, setTimer] = useState(0);
  const [exercises, setExercises] = useState<LocalExercise[]>([]);

  const plan = plans?.find((item) => item.id === planId) ?? plans?.[0];
  const days = plan?.days ?? [];
  const day: WorkoutDay | undefined = days.find((item) => item.id === dayId) ?? days[0];
  const progress = useMemo(() => {
    const total = exercises.reduce((sum, ex) => sum + ex.sets.length, 0);
    const done = exercises.reduce((sum, ex) => sum + ex.sets.filter((s) => s.completed).length, 0);
    return total ? Math.round((done / total) * 100) : 0;
  }, [exercises]);

  function bootWorkout() {
    if (!day) return toast.error('Choose a workout day first');
    const local = day.exercises.map((item, index) => ({
      exerciseId: item.exerciseId,
      name: item.exercise.name,
      videoUrl: item.exercise.videoUrl,
      order: index,
      sets: Array.from({ length: item.targetSets }, (_, i) => ({ setNumber: i + 1, reps: parseInt(item.targetReps) || 8, weightKg: item.targetWeightKg ?? 0, restSec: item.targetRestSec, completed: false }))
    }));
    setExercises(local);
    setStartedAt(Date.now());
    setActiveIndex(0);
    void fitnessApi.startSession({ planId: plan?.id, dayId: day.id, exercises: local }).then((session) => setSessionId(session.id)).catch(() => toast.error('Workout opened locally, but session was not saved.'));
  }

  function completeSet(exIndex: number, setIndex: number) {
    setExercises((current) => current.map((ex, i) => i === exIndex ? { ...ex, sets: ex.sets.map((set, s) => s === setIndex ? { ...set, completed: !set.completed } : set) } : ex));
    const rest = exercises[exIndex]?.sets[setIndex]?.restSec ?? 90;
    setTimer(rest);
    const interval = window.setInterval(() => setTimer((t) => {
      if (t <= 1) { window.clearInterval(interval); return 0; }
      return t - 1;
    }), 1000);
  }

  function updateSet(exIndex: number, setIndex: number, field: 'reps' | 'weightKg', value: number) {
    setExercises((current) => current.map((ex, i) => i === exIndex ? { ...ex, sets: ex.sets.map((set, s) => s === setIndex ? { ...set, [field]: value } : set) } : ex));
  }

  async function finishWorkout() {
    if (!sessionId) return toast.error('Session is still starting. Try again.');
    const durationMin = startedAt ? Math.max(1, Math.round((Date.now() - startedAt) / 60000)) : 0;
    await fitnessApi.finishSession(sessionId, { durationMin, difficultyRating: 7, exercises });
    toast.success('Workout finished and saved');
    setExercises([]); setSessionId(''); setStartedAt(null); setTimer(0);
  }

  const active = exercises[activeIndex];

  if (!exercises.length) {
    return (
      <div className="mx-auto max-w-2xl space-y-5">
        <div><h1 className="text-3xl font-black">Mobile Gym Mode</h1><p className="mt-1 text-sm text-zinc-400">Big controls, rest timer, quick set tracking, and minimal distractions.</p></div>
        <Card className="space-y-4">
          <div><label className="mb-2 block text-xs uppercase tracking-[0.18em] text-zinc-500">Plan</label><Select value={plan?.id ?? ''} onChange={(e) => { setPlanId(e.target.value); setDayId(''); }}><option value="">Choose plan</option>{plans?.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</Select></div>
          <div><label className="mb-2 block text-xs uppercase tracking-[0.18em] text-zinc-500">Day</label><Select value={day?.id ?? ''} onChange={(e) => setDayId(e.target.value)}><option value="">Choose day</option>{days.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</Select></div>
          <Button size="lg" className="w-full py-4 text-lg" onClick={bootWorkout}><PlayCircle size={20}/> Start Workout</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <Card className="sticky top-[74px] z-20 p-4">
        <div className="flex items-center justify-between"><div><p className="text-xs text-zinc-500">Workout progress</p><h1 className="text-xl font-black">{day?.name}</h1></div><Badge>{progress}%</Badge></div>
        <div className="mt-3 h-2 rounded-full bg-white/10"><div className="h-full rounded-full bg-white transition-all" style={{ width: `${progress}%` }} /></div>
        {timer > 0 && <div className="mt-3 flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] py-3 text-2xl font-black"><Clock/> {timer}s</div>}
      </Card>

      <Card className="p-5">
        <div className="flex items-start justify-between gap-3"><div><p className="text-sm text-zinc-500">Exercise {activeIndex + 1} of {exercises.length}</p><h2 className="text-3xl font-black">{active?.name}</h2></div>{active?.videoUrl && <a href={active.videoUrl} target="_blank" rel="noreferrer"><Button variant="ghost"><Video size={16}/> Form</Button></a>}</div>
        <div className="mt-5 space-y-3">
          {active?.sets.map((set, setIndex) => (
            <div key={set.setNumber} className="rounded-3xl border border-white/10 bg-black/30 p-4">
              <div className="mb-3 flex items-center justify-between"><span className="text-lg font-bold">Set {set.setNumber}</span><Button size="sm" variant={set.completed ? 'primary' : 'ghost'} onClick={() => completeSet(activeIndex, setIndex)}><Check size={15}/> {set.completed ? 'Done' : 'Complete'}</Button></div>
              <div className="grid grid-cols-2 gap-3">
                <label className="text-sm text-zinc-400">Reps<input className="mt-1 w-full rounded-2xl border border-white/10 bg-black px-4 py-4 text-center text-2xl font-black text-white" type="number" value={set.reps} onChange={(e) => updateSet(activeIndex, setIndex, 'reps', Number(e.target.value))} /></label>
                <label className="text-sm text-zinc-400">Weight kg<input className="mt-1 w-full rounded-2xl border border-white/10 bg-black px-4 py-4 text-center text-2xl font-black text-white" type="number" value={set.weightKg} onChange={(e) => updateSet(activeIndex, setIndex, 'weightKg', Number(e.target.value))} /></label>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <Button variant="ghost" size="lg" disabled={activeIndex === 0} onClick={() => setActiveIndex((v) => Math.max(0, v - 1))}>Previous</Button>
        <Button size="lg" disabled={activeIndex === exercises.length - 1} onClick={() => setActiveIndex((v) => Math.min(exercises.length - 1, v + 1))}>Next</Button>
      </div>
      <Button variant="danger" size="lg" className="w-full" onClick={finishWorkout}>End & Save Workout</Button>
    </div>
  );
}
