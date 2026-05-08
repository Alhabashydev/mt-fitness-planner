import { Dumbbell } from 'lucide-react';
import { Card } from './Card';

export function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <Card className="flex flex-col items-center justify-center py-12 text-center">
      <div className="mb-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4"><Dumbbell /></div>
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-zinc-400">{text}</p>
    </Card>
  );
}
