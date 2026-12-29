import { useState, type KeyboardEvent } from "react";
import { getAxisTicks } from "@/features/teach/salesPeriod";
import { useLanguage } from "@/i18n/LanguageProvider";
import { cn } from "@/utils/cn";
import { formatCurrency } from "@/utils/format";

export interface RevenueBar {
  /** For example "January 2026" or "5 January 2026". */
  name: string;
  /** Below the bar. Empty where there is no room for it. */
  label: string;
  total: number;
}

interface RevenueChartProps {
  label: string;
  bars: readonly RevenueBar[];
}

const KEY_TARGETS: Partial<
  Record<string, (current: number, last: number) => number>
> = {
  ArrowLeft: (current) => Math.max(current - 1, 0),
  ArrowRight: (current, last) => Math.min(current + 1, last),
  Home: () => 0,
  End: (_current, last) => last,
};

export function RevenueChart({ label, bars }: RevenueChartProps) {
  const language = useLanguage();
  const [shownIndex, setShownIndex] = useState<number | null>(null);

  const highest = Math.max(...bars.map(({ total }) => total));
  const ticks = getAxisTicks(highest);
  const top = ticks[ticks.length - 1] || 1;
  const toPercent = (value: number) => `${(value / top) * 100}%`;
  const compact = new Intl.NumberFormat(language, {
    notation: "compact",
    maximumFractionDigits: 1,
  });
  const highestIndex = bars.findIndex(({ total }) => total === highest);
  const isDense = bars.length > 12;

  // One stop for Tab, then the arrow keys go from bar to bar.
  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const getTarget = KEY_TARGETS[event.key];
    if (!getTarget) return;
    event.preventDefault();
    const columns = [
      ...event.currentTarget.parentElement!.querySelectorAll("button"),
    ];
    const current = columns.indexOf(event.currentTarget);
    columns[getTarget(current, columns.length - 1)].focus();
  };

  return (
    <div
      role="group"
      aria-label={label}
      className="grid h-60 grid-cols-[auto_minmax(0,1fr)] pb-7 text-xs tabular-nums text-muted-foreground sm:h-[300px]"
    >
      <div aria-hidden className="relative w-12">
        {ticks.map((tick) => (
          <span
            key={tick}
            className="absolute right-2 translate-y-1/2 whitespace-nowrap"
            style={{ bottom: toPercent(tick) }}
          >
            {compact.format(tick)}
          </span>
        ))}
      </div>
      <div className="relative flex" onMouseLeave={() => setShownIndex(null)}>
        {ticks.map((tick) => (
          <span
            key={tick}
            aria-hidden
            className={cn(
              "absolute inset-x-0 h-px",
              tick === 0 ? "bg-input" : "bg-border"
            )}
            style={{ bottom: toPercent(tick) }}
          />
        ))}
        {bars.map(({ name, label: barLabel, total }, index) => {
          const isShown = index === shownIndex;
          return (
            <button
              key={name}
              type="button"
              tabIndex={index === (shownIndex ?? 0) ? 0 : -1}
              aria-label={`${name}: ${formatCurrency(total)}`}
              onPointerEnter={() => setShownIndex(index)}
              onFocus={() => setShownIndex(index)}
              onBlur={() => setShownIndex(null)}
              onKeyDown={handleKeyDown}
              className="relative flex min-w-0 flex-1 cursor-default items-end justify-center rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span
                className={cn(
                  "relative max-w-6 bg-primary",
                  isDense
                    ? "w-[calc(100%-2px)] rounded-t-[3px]"
                    : "w-[calc(100%-4px)] rounded-t",
                  isShown && "bg-primary/80"
                )}
                style={{ height: toPercent(total) }}
              >
                {shownIndex === null && highest > 0 && index === highestIndex && (
                  <span className="absolute bottom-full left-1/2 -translate-x-1/2 whitespace-nowrap pb-1 font-semibold text-foreground">
                    {compact.format(total)}
                  </span>
                )}
                {isShown && (
                  <span
                    className={cn(
                      "pointer-events-none absolute bottom-full z-10 mb-2 flex flex-col whitespace-nowrap rounded-lg border bg-popover px-3 py-2 text-left shadow-md",
                      index < bars.length * 0.2
                        ? "left-0"
                        : index >= bars.length * 0.8
                          ? "right-0"
                          : "left-1/2 -translate-x-1/2"
                    )}
                  >
                    <strong className="text-sm text-foreground">
                      {formatCurrency(total)}
                    </strong>
                    {name}
                  </span>
                )}
              </span>
              <span
                className={cn(
                  "absolute left-1/2 top-full -translate-x-1/2 whitespace-nowrap pt-2",
                  !isDense && index % 2 === 1 && "max-[479px]:hidden"
                )}
              >
                {barLabel}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
