interface ErrorBoxProps {
  message: string | null;
}

export function ErrorBox({ message }: ErrorBoxProps) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="bg-error-bg border border-error text-text-primary rounded-md px-3 py-2.5 text-[13px] mb-3 flex items-start gap-2"
    >
      <span className="material-symbols-outlined text-error text-[18px] shrink-0 mt-0.5">
        error
      </span>
      <span>{message}</span>
    </div>
  );
}
