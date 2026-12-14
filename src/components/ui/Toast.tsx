interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-1/2 -translate-x-1/2 bg-surface-highest border border-border text-text-primary px-4 py-2.5 rounded-lg text-[13px] font-bold z-[100] shadow-xl flex items-center gap-2 whitespace-nowrap"
    >
      <span className="material-symbols-outlined text-success text-[18px]">check_circle</span>
      <span>{message}</span>
    </div>
  );
}
