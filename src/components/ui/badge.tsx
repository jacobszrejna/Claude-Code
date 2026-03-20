import { cn } from '@/lib/utils';
import { HTMLAttributes } from 'react';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
}

function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  const variants = {
    default: 'bg-[rgba(201,168,76,0.1)] text-[#C9A84C] border border-[rgba(201,168,76,0.3)]',
    success: 'bg-[rgba(109,191,138,0.1)] text-[#6DBF8A] border border-[rgba(109,191,138,0.3)]',
    warning: 'bg-[rgba(201,168,76,0.15)] text-[#E8C96A] border border-[rgba(201,168,76,0.4)]',
    danger: 'bg-[rgba(223,107,107,0.1)] text-[#DF6B6B] border border-[rgba(223,107,107,0.3)]',
    info: 'bg-[rgba(107,170,223,0.1)] text-[#6BAADF] border border-[rgba(107,170,223,0.3)]',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 text-xs font-cinzel tracking-wider uppercase',
        variants[variant],
        className
      )}
      {...props}
    />
  );
}

export { Badge };
