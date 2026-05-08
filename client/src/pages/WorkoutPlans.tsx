import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Copy, Plus, Trash2 } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { fitnessApi } from '../services/fitness';
import { difficultyLabel, goalLabel } from '../lib/format';

export default function WorkoutPlans() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['plans'], queryFn: fitnessApi.plans });
  const duplicate = useMutation({ mutationFn: fitnessApi.duplicatePlan, onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['plans'] }); toast.success('Plan duplicated'); } });
  const remove = useMutation({ mutationFn: fitnessApi.deletePlan, onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['plans'] }); toast.success('Plan deleted'); } });

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div><h1 className="text-3xl font-black">Workout Plans</h1><p className="mt-1 text-sm text-zinc-400">Your private training plans and imported copies.</p></div>
        <Link to="/app/plans/new"><Button><Plus size={16}/> New Plan</Button></Link>
      </div>
      {isLoading && <Card>Loading plans...</Card>}
      {!isLoading && !data?.length && <EmptyState title="No workout plans" text="Create a custom plan or use a ready-made template." />}
      <div className="grid gap-4 lg:grid-cols-2">
        {data?.map((plan) => (
          <Card key={plan.id} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">{plan.name}</h2>
                <div className="mt-3 flex flex-wrap gap-2"><Badge>{goalLabel[plan.goal]}</Badge><Badge>{difficultyLabel[plan.difficulty]}</Badge><Badge>{plan.days?.length ?? 0} days</Badge></div>
              </div>
              <Badge>{plan.source}</Badge>
            </div>
            <p className="mt-4 line-clamp-2 text-sm text-zinc-400">{plan.description || 'No description yet.'}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link to={`/app/plans/${plan.id}`}><Button>Open</Button></Link>
              <Button variant="ghost" onClick={() => duplicate.mutate(plan.id)}><Copy size={15}/> Duplicate</Button>
              <Button variant="danger" onClick={() => confirm('Delete this plan?') && remove.mutate(plan.id)}><Trash2 size={15}/> Delete</Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
