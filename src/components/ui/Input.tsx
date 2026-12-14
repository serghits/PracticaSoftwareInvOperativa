import type { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export function Input({ invalid = false, className = '', ...props }: InputProps) {
  return (
    <input
      className={`w-full bg-surface-high border border-border text-text-primary rounded px-2.5 py-1.5 font-mono text-[13px] transition-colors duration-150 focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent ${
        invalid ? 'input-invalid' : ''
      } ${className}`}
      {...props}
    />
  );
}
