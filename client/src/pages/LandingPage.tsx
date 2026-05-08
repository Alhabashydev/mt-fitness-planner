import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Activity, BarChart3, Dumbbell, PlayCircle, Shield, Users } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

const features = [
  ['Workout Builder', 'Create plans, days, exercises, sets, reps, rest, and notes.', Dumbbell],
  ['Mobile Gym Mode', 'Big cards, set tracking, rest timer, and form help inside the gym.', PlayCircle],
  ['Progress Tracking', 'Track weight, measurements, workout history, and PRs.', BarChart3],
  ['Private Accounts', 'Each user keeps separate plans, progress, notes, and settings.', Shield],
  ['Friends & Groups', 'Share templates, join challenges, and control privacy.', Users],
  ['Exercise Library', 'Exercises include instructions, common mistakes, safety tips, and videos.', Activity]
] as const;

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#030303] text-white mt-grid">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-black/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-2xl bg-white font-black text-black">MT</div>
            <span className="font-bold">Fitness Planner</span>
          </div>
          <div className="flex gap-2">
            <Link to="/login"><Button variant="ghost">Login</Button></Link>
            <Link to="/register"><Button>Start Free</Button></Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-16">
        <section className="grid items-center gap-10 lg:grid-cols-[1.05fr_.95fr]">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            <div className="mb-5 inline-flex rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-semibold text-zinc-300">Premium MT Black fitness SaaS</div>
            <h1 className="max-w-4xl text-5xl font-black tracking-tight sm:text-6xl lg:text-7xl">Build workouts. Train smarter. Track every rep.</h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-zinc-400">A real full-stack workout planner for you and your friends: accounts, templates, gym mode, form videos, body tracking, personal records, import/export, and private progress data.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/register"><Button size="lg"><Dumbbell size={18}/> Create Account</Button></Link>
              <Link to="/login"><Button size="lg" variant="ghost">Use Demo Login</Button></Link>
            </div>
          </motion.div>

          <Card className="soft-glow p-4">
            <div className="rounded-3xl border border-white/10 bg-black/50 p-4">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-sm text-zinc-400">Today</p>
                  <h3 className="text-2xl font-bold">Upper Strength</h3>
                </div>
                <Button><PlayCircle size={16}/> Start</Button>
              </div>
              {['Bench Press', 'Lat Pulldown', 'Seated Cable Row', 'Overhead Press'].map((item, i) => (
                <div key={item} className="mb-3 rounded-2xl border border-white/10 bg-white/[0.035] p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-bold">{item}</div>
                      <div className="text-xs text-zinc-500">{i === 0 ? '4 sets · 5 reps · 150s rest' : '3 sets · 8-12 reps · 90s rest'}</div>
                    </div>
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-black">Form</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </section>

        <section className="mt-16 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {features.map(([title, text, Icon]) => (
            <Card key={title} className="p-5">
              <Icon className="mb-4 text-white" />
              <h3 className="text-lg font-bold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-zinc-400">{text}</p>
            </Card>
          ))}
        </section>
      </main>
    </div>
  );
}
