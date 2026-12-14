import type { SelectHTMLAttributes, ReactNode } from 'react';

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean;
  children: ReactNode;
}

export function Select({ invalid = false, className = '', children, ...props }: SelectProps) {
  return (
    <select
      className={`w-full bg-surface-high border border-border text-text-primary rounded px-2.5 py-1.5 font-mono text-[13px] transition-colors duration-150 focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent ${
        invalid ? 'input-invalid' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </select>
  );
}
