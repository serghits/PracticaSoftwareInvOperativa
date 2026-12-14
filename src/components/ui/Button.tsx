import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'danger';
export type ButtonSize = 'md' | 'sm' | 'icon';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

const VARIANT_CLS: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-white hover:bg-accent-hover border-transparent',
  secondary: 'bg-surface-high text-text-primary border-border hover:bg-surface-highest',
  danger: 'bg-error-bg text-error border-error hover:opacity-90',
};

const SIZE_CLS: Record<ButtonSize, string> = {
  md: 'h-[38px] px-3.5 text-[13px] rounded-lg',
  sm: 'h-[30px] px-2.5 text-xs rounded-md',
  icon: 'w-8 h-8 p-0 rounded-md',
};

export function Button({
  variant = 'secondary',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 font-body font-bold border cursor-pointer transition-colors duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${VARIANT_CLS[variant]} ${SIZE_CLS[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
