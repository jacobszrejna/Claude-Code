import { cn } from '@/lib/utils';
import { ButtonHTMLAttributes, forwardRef } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(({
  className,
  variant = 'primary',
  size = 'md',
  loading,
  disabled,
  children,
  ...props
}, ref) => {
  const variants = {
    primary: 'bg-[#C9A84C] text-[#0A0A0A] hover:bg-[#E8C96A] font-cinzel font-semibold tracking-wider uppercase',
    outline: 'border border-[rgba(201,168,76,0.45)] text-[#C9A84C] hover:bg-[#C9A84C] hover:text-[#0A0A0A] font-cinzel font-semibold tracking-wider uppercase',
    ghost: 'text-[#C8C4B8] hover:text-[#C9A84C] hover:bg-[rgba(201,168,76,0.05)]',
    danger: 'bg-[#DF6B6B] text-white hover:bg-red-600 font-cinzel font-semibold tracking-wider uppercase',
  };

  const sizes = {
    sm: 'px-4 py-2 text-xs',
    md: 'px-6 py-3 text-sm',
    lg: 'px-8 py-4 text-base',
  };

  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {loading && (
        <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      )}
      {children}
    </button>
  );
});
Button.displayName = 'Button';

export { Button };
