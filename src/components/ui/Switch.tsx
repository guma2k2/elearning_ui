interface SwitchProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

/** The area that reacts to a click is larger than what is visible. */
export function Switch({ label, checked, onChange }: SwitchProps) {
  return (
    <span className="relative mt-0.5 block h-6 w-11 shrink-0">
      <input
        type="checkbox"
        role="switch"
        aria-label={label}
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="peer absolute -inset-2.5 z-10 h-11 w-16 cursor-pointer opacity-0"
      />
      <span
        aria-hidden
        className="block h-full rounded-full bg-input transition-colors after:absolute after:left-[3px] after:top-[3px] after:h-[18px] after:w-[18px] after:rounded-full after:bg-white after:transition-transform peer-checked:bg-primary peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 motion-reduce:transition-none motion-reduce:after:transition-none"
      />
    </span>
  );
}
