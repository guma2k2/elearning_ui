import type { ReactNode } from "react";

interface SalesTableProps {
  label: string;
  heads: readonly string[];
  rows: readonly { key: string | number; cells: readonly ReactNode[] }[];
}

/** The first column is text, the others are numbers. */
export function SalesTable({ label, heads, rows }: SalesTableProps) {
  return (
    <table
      aria-label={label}
      className="w-full [&_:is(td,th)+:is(td,th)]:whitespace-nowrap [&_:is(td,th)+:is(td,th)]:pl-4 [&_:is(td,th)+:is(td,th)]:text-right"
    >
      <thead>
        <tr className="text-left text-xs text-muted-foreground">
          {heads.map((head) => (
            <th key={head} scope="col" className="pb-2.5 font-normal">
              {head}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(({ key, cells }) => (
          <tr key={key} className="border-t">
            {cells.map((cell, index) => (
              <td
                key={index}
                className="py-3 align-top tabular-nums first:break-words first:font-medium"
              >
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
