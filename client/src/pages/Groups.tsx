import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { useState } from 'react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Input, Label } from '../components/ui/Input';
import { fitnessApi } from '../services/fitness';

export default function Groups() {
  const queryClient = useQueryClient();
  const { data } = useQuery({ queryKey: ['groups'], queryFn: fitnessApi.groups });
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const create = useMutation({ mutationFn: () => fitnessApi.createGroup({ name, description }), onSuccess: () => { setName(''); setDescription(''); queryClient.invalidateQueries({ queryKey: ['groups'] }); toast.success('Group created'); } });

  return (
    <div className="space-y-5">
      <div><h1 className="text-3xl font-black">Friends / Groups</h1><p className="mt-1 text-sm text-zinc-400">Share templates and join challenges while keeping privacy controls.</p></div>
      <div className="grid gap-4 xl:grid-cols-[1fr_360px]">
        <div className="grid gap-4 md:grid-cols-2">{data?.map((group: any) => <Card key={group.id}><div className="mb-4 flex items-center justify-between"><Users/><Badge>{group.members?.length ?? 0} members</Badge></div><h2 className="text-xl font-bold">{group.name}</h2><p className="mt-2 text-sm text-zinc-400">{group.description}</p><div className="mt-4 text-sm text-zinc-500">Challenges: {group.challenges?.length ?? 0}</div></Card>)}</div>
        <Card><h2 className="mb-4 text-xl font-bold">Create group</h2><div className="space-y-3"><div><Label>Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="MT Gym Crew" /></div><div><Label>Description</Label><Input value={description} onChange={(e) => setDescription(e.target.value)} /></div><Button disabled={!name} onClick={() => create.mutate()}>Create Group</Button></div></Card>
      </div>
    </div>
  );
}
