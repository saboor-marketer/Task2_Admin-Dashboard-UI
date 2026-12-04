import React from "react";
import { ArrowUp, ArrowDown, ArrowUpDown } from "lucide-react";
import { SortDirection } from "../../types/dashboard";
import { LoadingState } from "./LoadingState";
import { EmptyState } from "./EmptyState";

export interface TableColumn<T> {
  key: string;
  header: string;
  sortable?: boolean;
  align?: "left" | "right" | "center";
  className?: string;
  render: (item: T) => React.ReactNode;
}

interface DataTableProps<T> {
  caption: string;
  columns: TableColumn<T>[];
  data: T[];
  rowKey: (item: T) => string;
  sortKey?: string;
  sortDirection?: SortDirection;
  onSort?: (key: string) => void;
  isLoading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
}

export function DataTable<T>({
  caption,
  columns,
  data,
  rowKey,
  sortKey,
  sortDirection,
  onSort,
  isLoading = false,
  emptyTitle = "No matching records found",
  emptyDescription = "Try adjusting your search query or status filter.",
  emptyActionLabel,
  onEmptyAction,
}: DataTableProps<T>) {
  if (isLoading) {
    return <LoadingState rows={5} label={`Loading ${caption}...`} />;
  }

  if (data.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        actionLabel={emptyActionLabel}
        onAction={onEmptyAction}
      />
    );
  }

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/70">
            {columns.map((col) => {
              const isSorted = sortKey === col.key;
              const ariaSort: "ascending" | "descending" | "none" | undefined =
                col.sortable
                  ? isSorted
                    ? sortDirection === "asc"
                      ? "ascending"
                      : "descending"
                    : "none"
                  : undefined;

              const alignClass =
                col.align === "right"
                  ? "text-right"
                  : col.align === "center"
                  ? "text-center"
                  : "text-left";

              return (
                <th
                  key={col.key}
                  scope="col"
                  aria-sort={ariaSort}
                  className={`px-4 py-3 text-xs font-semibold tracking-wider uppercase text-slate-700 dark:text-slate-300 whitespace-nowrap ${alignClass} ${
                    col.className || ""
                  }`}
                >
                  {col.sortable && onSort ? (
                    <button
                      type="button"
                      onClick={() => onSort(col.key)}
                      aria-label={`${col.header} — sort column`}
                      className={`inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer ${
                        col.align === "right" ? "ml-auto" : ""
                      }`}
                    >
                      <span>{col.header}</span>
                      {isSorted ? (
                        sortDirection === "asc" ? (
                          <ArrowUp
                            className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400"
                            aria-hidden="true"
                          />
                        ) : (
                          <ArrowDown
                            className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400"
                            aria-hidden="true"
                          />
                        )
                      ) : (
                        <ArrowUpDown
                          className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  ) : (
                    <span>{col.header}</span>
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/80 bg-white dark:bg-[#111827]">
          {data.map((item) => (
            <tr
              key={rowKey(item)}
              className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors"
            >
              {columns.map((col) => {
                const alignClass =
                  col.align === "right"
                    ? "text-right"
                    : col.align === "center"
                    ? "text-center"
                    : "text-left";
                return (
                  <td
                    key={col.key}
                    className={`px-4 py-3.5 text-sm text-slate-700 dark:text-slate-200 whitespace-nowrap ${alignClass} ${
                      col.className || ""
                    }`}
                  >
                    {col.render(item)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
