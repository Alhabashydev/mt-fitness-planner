import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input, Label, Select, Textarea } from '../components/ui/Input';
import { fitnessApi } from '../services/fitness';
import { getApiError } from '../lib/api';

const schema = z.object({
  name: z.string().min(2),
  goal: z.enum(['MUSCLE_GAIN', 'FAT_LOSS', 'STRENGTH', 'GENERAL_FITNESS', 'MAINTENANCE']),
  difficulty: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']),
  description: z.string().optional()
});

type FormData = z.infer<typeof schema>;

export default function WorkoutBuilder() {
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { isSubmitting } } = useForm<FormData>({ resolver: zodResolver(schema), defaultValues: { goal: 'MUSCLE_GAIN', difficulty: 'BEGINNER' } });

  async function onSubmit(data: FormData) {
    try {
      const plan = await fitnessApi.createPlan(data);
      await fitnessApi.createDay(plan.id, { name: 'Day 1' });
      toast.success('Plan created');
      navigate(`/app/plans/${plan.id}`);
    } catch (error) { toast.error(getApiError(error)); }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div><h1 className="text-3xl font-black">Workout Builder</h1><p className="mt-1 text-sm text-zinc-400">Start with the plan basics, then add days and exercises.</p></div>
      <Card>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div><Label>Plan name</Label><Input placeholder="Push Pull Legs" {...register('name')} /></div>
          <div className="grid gap-4 md:grid-cols-2">
            <div><Label>Goal</Label><Select {...register('goal')}><option value="MUSCLE_GAIN">Muscle Gain</option><option value="FAT_LOSS">Fat Loss</option><option value="STRENGTH">Strength</option><option value="GENERAL_FITNESS">General Fitness</option><option value="MAINTENANCE">Maintenance</option></Select></div>
            <div><Label>Difficulty</Label><Select {...register('difficulty')}><option value="BEGINNER">Beginner</option><option value="INTERMEDIATE">Intermediate</option><option value="ADVANCED">Advanced</option></Select></div>
          </div>
          <div><Label>Description</Label><Textarea rows={4} placeholder="What is this plan for?" {...register('description')} /></div>
          <Button disabled={isSubmitting}>{isSubmitting ? 'Creating...' : 'Create Plan'}</Button>
        </form>
      </Card>
    </div>
  );
}
