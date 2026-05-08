import { useState } from 'react';
import toast from 'react-hot-toast';
import { api, getApiError } from '../lib/api';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input, Label } from '../components/ui/Input';

export default function Settings() {
  const { user, refresh } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [privacy, setPrivacy] = useState({
    shareBodyWeight: Boolean(user?.privacy?.shareBodyWeight),
    shareWorkoutHistory: Boolean(user?.privacy?.shareWorkoutHistory),
    sharePersonalRecords: Boolean(user?.privacy?.sharePersonalRecords ?? true),
    shareNotes: Boolean(user?.privacy?.shareNotes),
    shareProgressPhotos: Boolean(user?.privacy?.shareProgressPhotos)
  });

  async function save() {
    try { await api.put('/users/me', { name, privacy }); await refresh(); toast.success('Settings saved'); } catch (e) { toast.error(getApiError(e)); }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div><h1 className="text-3xl font-black">Settings</h1><p className="mt-1 text-sm text-zinc-400">Control your profile, privacy, timer, and units.</p></div>
      <Card className="space-y-4"><div><Label>Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div><div className="space-y-3"><h2 className="text-xl font-bold">Privacy</h2>{Object.entries(privacy).map(([key, value]) => <label key={key} className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/30 p-4 text-sm"><span>{key.replace('share', 'Share ').replace(/([A-Z])/g, ' $1')}</span><input type="checkbox" checked={value} onChange={(e) => setPrivacy((p) => ({ ...p, [key]: e.target.checked }))} /></label>)}</div><Button onClick={save}>Save Settings</Button></Card>
    </div>
  );
}
