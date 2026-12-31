interface StaminaBarProps {
  value: number;
  className?: string;
}

export function StaminaBar({ value, className = '' }: StaminaBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const fillColor =
    clamped >= 80
      ? 'var(--accent)'
      : clamped >= 60
        ? 'var(--stamina-medium, var(--warn-border))'
        : 'var(--stamina-low, var(--bad-border))';

  return (
    <div
      className={`h-2 w-full bg-(--muted-bg) border-[1.5px] border-[#111111] rounded-[3px] overflow-hidden ${className}`}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full transition-all duration-150"
        style={{ width: `${clamped}%`, backgroundColor: fillColor }}
      />
    </div>
  );
}
