import { Minus, Plus } from 'lucide-react';

interface Props {
  value: number;
  onChange: (n: number) => void;
  label: string;
  small?: boolean;
}

export function QuantityStepper({ value, onChange, label, small = false }: Props) {
  const size = small ? 'h-[34px] w-[34px]' : 'h-[46px] w-[46px]';
  return (
    <div role="group" aria-label={label} className="inline-flex items-center rounded-full border border-ink/15 bg-white">
      <button type="button" aria-label="Decrease quantity" disabled={value <= 1} onClick={() => onChange(value - 1)}
        className={`${size} grid place-items-center rounded-full transition hover:bg-cream disabled:opacity-40`}>
        <Minus size={small ? 14 : 16} />
      </button>
      <output aria-live="polite" className={`text-center font-medium ${small ? 'min-w-[26px]' : 'min-w-[34px]'}`}>{value}</output>
      <button type="button" aria-label="Increase quantity" disabled={value >= 20} onClick={() => onChange(value + 1)}
        className={`${size} grid place-items-center rounded-full transition hover:bg-cream disabled:opacity-40`}>
        <Plus size={small ? 14 : 16} />
      </button>
    </div>
  );
}
