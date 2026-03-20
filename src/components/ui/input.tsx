import { cn } from '@/lib/utils';
import { InputHTMLAttributes, forwardRef } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(({
  className,
  label,
  error,
  ...props
}, ref) => {
  return (
    <div className="w-full">
      {label && (
        <label className="block font-cinzel text-xs tracking-widest uppercase text-[#C8C4B8] mb-2">
          {label}
        </label>
      )}
      <input
        ref={ref}
        className={cn(
          'w-full bg-[#141414] border border-[rgba(201,168,76,0.18)] text-[#F8F6F0] placeholder-[#C8C4B8] px-4 py-3 text-sm font-inter focus:outline-none focus:border-[rgba(201,168,76,0.45)] transition-colors',
          error && 'border-[#DF6B6B]',
          className
        )}
        {...props}
      />
      {error && (
        <p className="mt-1 text-xs text-[#DF6B6B]">{error}</p>
      )}
    </div>
  );
});
Input.displayName = 'Input';

export { Input };
