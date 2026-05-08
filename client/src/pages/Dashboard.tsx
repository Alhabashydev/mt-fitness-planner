import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Activity, BarChart3, Dumbbell, Flame, Trophy } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { StatCard } from '../components/ui/StatCard';
import { EmptyState } from '../components/ui/EmptyState';
import { fitnessApi } from '../services/fitness';
import { useAuth } from '../hooks/useAuth';
import { dateShort, formatKg, goalLabel } from '../lib/format';

export default function Dashboard() {
  const { user } = useAuth();
  const plans = useQuery({ queryKey: ['plans'], queryFn: fitnessApi.plans });
  const weight = useQuery({ queryKey: ['weight'], queryFn: fitnessApi.weight });
  const history = useQuery({ queryKey: ['history'], queryFn: fitnessApi.history });
  const prs = useQuery({ queryKey: ['prs'], queryFn: fitnessApi.records });

  const activePlan = plans.data?.[0];
  const latestWeight = weight.data?.at(-1);
  const weeklyWorkouts = history.data?.filter((s) => Date.now() - new Date(s.startedAt).getTime() < 7 * 86400000).length ?? 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm text-zinc-500">Welcome back</p>
          <h1 className="text-3xl font-black md:text-4xl">{user?.name}, ready to train?</h1>
        </div>
        <Link to="/app/start-workout"><Button size="lg"><Activity size={18}/> Quick Start Workout</Button></Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Weekly workouts" value={weeklyWorkouts} icon={<Flame size={18}/>} />
        <StatCard label="Current weight" value={latestWeight ? formatKg(latestWeight.weightKg) : '-'} icon={<BarChart3 size={18}/>} />
        <StatCard label="Active plans" value={plans.data?.length ?? 0} icon={<Dumbbell size={18}/>} />
        <StatCard label="Personal records" value={prs.data?.length ?? 0} icon={<Trophy size={18}/>} />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.2fr_.8fr]">
        <Card>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">Active workout plan</h2>
              {activePlan ? <p className="mt-1 text-sm text-zinc-400">{goalLabel[activePlan.goal]} · {activePlan.days?.length ?? 0} days</p> : null}
            </div>
            <Link to={activePlan ? `/app/plans/${activePlan.id}` : '/app/plans/new'}><Button variant="ghost">{activePlan ? 'Open' : 'Create'}</Button></Link>
          </div>
          {activePlan ? (
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              {activePlan.days?.map((day) => (
                <div key={day.id} className="rounded-2xl border border-white/10 bg-black/30 p-4">
                  <div className="font-bold">{day.name}</div>
                  <div className="mt-1 text-sm text-zinc-500">{day.exercises?.length ?? 0} exercises</div>
                </div>
              ))}
            </div>
          ) : <EmptyState title="No plan yet" text="Create a plan or use a template to get your week organized." />}
        </Card>

        <Card>
          <h2 className="text-xl font-bold">Recent history</h2>
          <div className="mt-4 space-y-3">
            {history.data?.slice(0, 5).map((session) => (
              <div key={session.id} className="rounded-2xl border border-white/10 bg-white/[0.035] p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold">{session.plan?.name ?? 'Workout'}</span>
                  <span className="text-xs text-zinc-500">{dateShort(session.startedAt)}</span>
                </div>
                <div className="mt-1 text-xs text-zinc-500">{session.durationMin ?? 0} min · {formatKg(session.totalVolume)} volume</div>
              </div>
            ))}
            {!history.data?.length && <p className="text-sm text-zinc-500">No completed workouts yet.</p>}
          </div>
        </Card>
      </div>
    </div>
  );
}
