import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Download, Upload } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input, Label, Select } from '../components/ui/Input';
import { fitnessApi } from '../services/fitness';
import { getApiError } from '../lib/api';

export default function ImportExport() {
  const { data: plans } = useQuery({ queryKey: ['plans'], queryFn: fitnessApi.plans });
  const [planId, setPlanId] = useState('');
  const [code, setCode] = useState('');
  const [importText, setImportText] = useState('');
  const [exportResult, setExportResult] = useState('');

  async function exportCode() {
    try { const res = await fitnessApi.exportCode(planId); setExportResult(res.code); toast.success('Share code generated'); } catch (e) { toast.error(getApiError(e)); }
  }
  async function exportJson() {
    try { const res = await fitnessApi.exportJson(planId); setExportResult(JSON.stringify(res, null, 2)); toast.success('JSON exported'); } catch (e) { toast.error(getApiError(e)); }
  }
  async function importByCode() {
    try { await fitnessApi.importCode(code); toast.success('Workout imported'); } catch (e) { toast.error(getApiError(e)); }
  }
  async function importByJson() {
    try { await fitnessApi.importJson(JSON.parse(importText)); toast.success('Workout imported'); } catch (e) { toast.error(getApiError(e)); }
  }

  return (
    <div className="space-y-5">
      <div><h1 className="text-3xl font-black">Import / Export</h1><p className="mt-1 text-sm text-zinc-400">Only workout structure is shared. Private progress, weight, PRs, notes, and friend data are excluded.</p></div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card><h2 className="mb-4 text-xl font-bold">Export workout</h2><div className="space-y-3"><div><Label>Workout plan</Label><Select value={planId} onChange={(e) => setPlanId(e.target.value)}><option value="">Choose plan</option>{plans?.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</Select></div><div className="flex gap-2"><Button disabled={!planId} onClick={exportCode}><Download size={15}/> Share Code</Button><Button disabled={!planId} variant="ghost" onClick={exportJson}>JSON</Button></div><textarea className="min-h-48 w-full rounded-2xl border border-white/10 bg-black/50 p-4 text-xs text-zinc-300" value={exportResult} onChange={(e) => setExportResult(e.target.value)} /></div></Card>
        <Card><h2 className="mb-4 text-xl font-bold">Import workout</h2><div className="space-y-3"><div><Label>Import code</Label><Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="MT-XXXXXXXXXX" /></div><Button disabled={!code} onClick={importByCode}><Upload size={15}/> Import Code</Button><div><Label>Or paste JSON</Label><textarea className="min-h-48 w-full rounded-2xl border border-white/10 bg-black/50 p-4 text-xs text-zinc-300" value={importText} onChange={(e) => setImportText(e.target.value)} /></div><Button variant="ghost" disabled={!importText} onClick={importByJson}>Preview & Import JSON</Button></div></Card>
      </div>
    </div>
  );
}
