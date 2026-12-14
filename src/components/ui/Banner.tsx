import type { ReactNode } from 'react';

interface BannerProps {
  variant?: 'warning' | 'success';
  icon?: string;
  children: ReactNode;
  action?: ReactNode;
}

export function Banner({ variant = 'warning', icon = 'warning', children, action }: BannerProps) {
  const cls =
    variant === 'warning'
      ? 'bg-surface-high border-warning text-text-primary'
      : 'bg-success-bg border-success-border text-success';
  const iconColor = variant === 'warning' ? 'text-warning' : 'text-success';

  return (
    <div className={`border rounded-md px-3 py-2 text-xs mb-3 flex items-center justify-between gap-2.5 flex-wrap ${cls}`}>
      <div className="flex items-center gap-2">
        <span className={`material-symbols-outlined text-[18px] shrink-0 ${iconColor}`}>{icon}</span>
        <div>{children}</div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
