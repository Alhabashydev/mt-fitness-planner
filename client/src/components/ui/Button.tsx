import { clsx } from 'clsx';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
};

export function Button({ className, variant = 'primary', size = 'md', children, ...props }: ButtonProps) {
  return (
    <button
      className={clsx(
        'inline-flex items-center justify-center gap-2 rounded-full border font-semibold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50',
        variant === 'primary' && 'border-white/20 bg-white text-black hover:bg-zinc-200 shadow-[0_0_40px_rgba(255,255,255,0.10)]',
        variant === 'ghost' && 'border-white/12 bg-white/[0.04] text-white hover:bg-white/[0.08]',
        variant === 'danger' && 'border-red-500/30 bg-red-500/15 text-red-100 hover:bg-red-500/25',
        size === 'sm' && 'px-3 py-1.5 text-xs',
        size === 'md' && 'px-4 py-2 text-sm',
        size === 'lg' && 'px-5 py-3 text-base',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
