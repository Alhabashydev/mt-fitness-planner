import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Activity, BarChart3, Dumbbell, Home, Import, LibraryBig, LogOut, PlayCircle, Ruler, Settings, Shield, Users, Video } from 'lucide-react';
import { Button } from '../ui/Button';
import { useAuth } from '../../hooks/useAuth';

const links = [
  ['Dashboard', '/app', Home],
  ['Plans', '/app/plans', Dumbbell],
  ['Templates', '/app/templates', LibraryBig],
  ['Gym Mode', '/app/start-workout', PlayCircle],
  ['Exercises', '/app/exercises', Activity],
  ['Videos', '/app/videos', Video],
  ['Weight', '/app/weight', BarChart3],
  ['Measurements', '/app/measurements', Ruler],
  ['PRs', '/app/personal-records', Shield],
  ['Import/Export', '/app/import-export', Import],
  ['Groups', '/app/groups', Users],
  ['Settings', '/app/settings', Settings]
] as const;

export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#030303] text-white">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-black/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-2xl border border-white/15 bg-white text-sm font-black text-black">MT</div>
            <div>
              <div className="text-sm font-bold">MT Fitness</div>
              <div className="text-xs text-zinc-500">Premium workout planner</div>
            </div>
          </div>
          <div className="hidden items-center gap-3 md:flex">
            <span className="text-sm text-zinc-400">{user?.name}</span>
            <Button variant="ghost" size="sm" onClick={() => { logout(); navigate('/'); }}><LogOut size={15}/> Logout</Button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-5 px-4 py-5 lg:grid-cols-[250px_1fr]">
        <aside className="glass sticky top-[76px] hidden h-[calc(100vh-96px)] rounded-3xl p-3 lg:block">
          <nav className="space-y-1">
            {links.map(([label, to, Icon]) => (
              <NavLink key={to} to={to} end={to === '/app'} className={({ isActive }) => `flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm transition ${isActive ? 'bg-white text-black' : 'text-zinc-300 hover:bg-white/[0.06] hover:text-white'}`}>
                <Icon size={17} /> {label}
              </NavLink>
            ))}
          </nav>
        </aside>

        <main className="min-w-0 pb-24">
          <Outlet />
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-black/85 px-2 py-2 backdrop-blur-xl lg:hidden">
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {links.slice(0, 8).map(([label, to, Icon]) => (
            <NavLink key={to} to={to} end={to === '/app'} className={({ isActive }) => `flex min-w-[76px] flex-col items-center rounded-2xl px-2 py-2 text-[11px] ${isActive ? 'bg-white text-black' : 'text-zinc-400'}`}>
              <Icon size={17} /> {label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
