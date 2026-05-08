import type { ReactNode } from 'react';
import { Card } from './Card';

export function StatCard({ label, value, icon }: { label: string; value: string | number; icon?: ReactNode }) {
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between text-zinc-400">
        <span className="text-xs uppercase tracking-[0.18em]">{label}</span>
        {icon}
      </div>
      <div className="mt-3 text-2xl font-bold text-white">{value}</div>
    </Card>
  );
}
