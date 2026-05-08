import { useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Input, Label, Select } from '../components/ui/Input';
import { fitnessApi } from '../services/fitness';
import { difficultyLabel, goalLabel } from '../lib/format';
import { useState } from 'react';

export default function WorkoutPlanDetails() {
  const { id = '' } = useParams();
  const queryClient = useQueryClient();
  const [dayName, setDayName] = useState('');
  const [selectedDay, setSelectedDay] = useState('');
  const [selectedExercise, setSelectedExercise] = useState('');
  const [sets, setSets] = useState(3);
  const [reps, setReps] = useState('8-12');
  const [rest, setRest] = useState(90);
  const plan = useQuery({ queryKey: ['plan', id], queryFn: () => fitnessApi.plan(id), enabled: Boolean(id) });
  const exercises = useQuery({ queryKey: ['exercises'], queryFn: () => fitnessApi.exercises() });
  const addDay = useMutation({ mutationFn: () => fitnessApi.createDay(id, { name: dayName || `Day ${(plan.data?.days?.length ?? 0) + 1}` }), onSuccess: () => { setDayName(''); queryClient.invalidateQueries({ queryKey: ['plan', id] }); toast.success('Day added'); } });
  const addExercise = useMutation({ mutationFn: () => fitnessApi.addExercise(selectedDay, { exerciseId: selectedExercise, targetSets: sets, targetReps: reps, targetRestSec: rest }), onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['plan', id] }); toast.success('Exercise added'); } });

  if (plan.isLoading) return <Card>Loading plan...</Card>;
  if (!plan.data) return <Card>Plan not found.</Card>;

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
        <div><h1 className="text-3xl font-black">{plan.data.name}</h1><p className="mt-2 text-sm text-zinc-400">{plan.data.description}</p><div className="mt-3 flex gap-2"><Badge>{goalLabel[plan.data.goal]}</Badge><Badge>{difficultyLabel[plan.data.difficulty]}</Badge></div></div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          {plan.data.days.map((day) => (
            <Card key={day.id}>
              <div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-bold">{day.name}</h2><Badge>{day.exercises.length} exercises</Badge></div>
              <div className="space-y-3">
                {day.exercises.map((item) => (
                  <div key={item.id} className="rounded-2xl border border-white/10 bg-black/30 p-4">
                    <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
                      <div><div className="font-bold">{item.exercise.name}</div><div className="text-sm text-zinc-500">{item.exercise.category} · {item.exercise.equipment.join(', ')}</div></div>
                      <div className="flex gap-2"><Badge>{item.targetSets} sets</Badge><Badge>{item.targetReps} reps</Badge><Badge>{item.targetRestSec}s rest</Badge></div>
                    </div>
                  </div>
                ))}
                {!day.exercises.length && <p className="text-sm text-zinc-500">No exercises yet. Add one from the panel.</p>}
              </div>
            </Card>
          ))}
        </div>

        <div className="space-y-4">
          <Card>
            <h3 className="mb-4 text-lg font-bold">Add day</h3>
            <Label>Day name</Label><Input value={dayName} onChange={(e) => setDayName(e.target.value)} placeholder="Push Day" />
            <Button className="mt-3" onClick={() => addDay.mutate()}><Plus size={15}/> Add Day</Button>
          </Card>

          <Card>
            <h3 className="mb-4 text-lg font-bold">Add exercise</h3>
            <div className="space-y-3">
              <div><Label>Day</Label><Select value={selectedDay} onChange={(e) => setSelectedDay(e.target.value)}><option value="">Choose day</option>{plan.data.days.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</Select></div>
              <div><Label>Exercise</Label><Select value={selectedExercise} onChange={(e) => setSelectedExercise(e.target.value)}><option value="">Choose exercise</option>{exercises.data?.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}</Select></div>
              <div className="grid grid-cols-3 gap-2"><div><Label>Sets</Label><Input type="number" value={sets} onChange={(e) => setSets(Number(e.target.value))} /></div><div><Label>Reps</Label><Input value={reps} onChange={(e) => setReps(e.target.value)} /></div><div><Label>Rest</Label><Input type="number" value={rest} onChange={(e) => setRest(Number(e.target.value))} /></div></div>
              <Button disabled={!selectedDay || !selectedExercise} onClick={() => addExercise.mutate()}>Add Exercise</Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
