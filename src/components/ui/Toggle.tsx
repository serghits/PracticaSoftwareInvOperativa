interface ToggleOption<T extends string> {
  value: T;
  label: string;
}

interface ToggleProps<T extends string> {
  value: T;
  options: readonly ToggleOption<T>[];
  onChange: (value: T) => void;
  ariaLabel?: string;
}

export function Toggle<T extends string>({ value, options, onChange, ariaLabel }: ToggleProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="inline-flex bg-surface-low border border-border rounded-md p-[3px] gap-[3px]"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            aria-pressed={active}
            className={`px-3.5 py-1.5 rounded text-[13px] font-body font-bold cursor-pointer transition-colors duration-150 whitespace-nowrap ${
              active
                ? 'bg-accent text-white'
                : 'bg-transparent text-text-secondary hover:text-text-primary'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
