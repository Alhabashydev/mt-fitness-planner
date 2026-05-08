import { X } from 'lucide-react';
import { Button } from './Button';

export function Modal({ open, title, children, onClose }: { open: boolean; title: string; children: React.ReactNode; onClose: () => void }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="glass max-h-[90vh] w-full max-w-3xl overflow-auto rounded-3xl p-5">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-white">{title}</h2>
          <Button variant="ghost" size="sm" onClick={onClose}><X size={16} /> Close</Button>
        </div>
        {children}
      </div>
    </div>
  );
}
