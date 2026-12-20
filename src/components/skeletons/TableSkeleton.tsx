import { Skeleton } from "@/components/ui/Skeleton";

interface TableSkeletonProps {
  columns?: number;
  rows?: number;
}

const WIDTH_PATTERN = ["w-12", "w-3/4", "w-2/3", "w-20", "w-16", "w-14"] as const;

export function TableSkeleton({
  columns = 6,
  rows = 6,
}: TableSkeletonProps) {
  const colIndexes = Array.from({ length: columns }, (_, i) => i);
  const rowIndexes = Array.from({ length: rows }, (_, i) => i);

  return (
    <div
      aria-busy="true"
      aria-label="Loading table"
      className="overflow-hidden rounded-xl border bg-card"
    >
      <div className="border-b bg-muted/40 px-4 py-3">
        <div
          className="grid items-center gap-4"
          style={{
            gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
          }}
        >
          {colIndexes.map((col) => (
            <Skeleton
              key={col}
              className={col === columns - 1 ? "ml-auto h-3 w-14" : "h-3 w-16"}
            />
          ))}
        </div>
      </div>

      <div className="divide-y">
        {rowIndexes.map((row) => (
          <div key={row} className="px-4 py-3.5">
            <div
              className="grid items-center gap-4"
              style={{
                gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
              }}
            >
              {colIndexes.map((col) => {
                if (col === columns - 1) {
                  return (
                    <div key={col} className="flex justify-end gap-1.5">
                      <Skeleton className="h-7 w-7 rounded-md" />
                      <Skeleton className="h-7 w-7 rounded-md" />
                    </div>
                  );
                }
                const widthClass = WIDTH_PATTERN[col % WIDTH_PATTERN.length];
                return <Skeleton key={col} className={`h-4 ${widthClass}`} />;
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
