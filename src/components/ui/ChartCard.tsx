import React, { useState } from "react";
import { Table } from "lucide-react";

interface ChartCardProps {
  id: string;
  title: string;
  description: string;
  srSummary: string;
  controls?: React.ReactNode;
  footerMetrics?: { label: string; value: string; delta?: string }[];
  tableHeaders?: string[];
  tableRows?: (string | number)[][];
  children: React.ReactNode;
}

export const ChartCard: React.FC<ChartCardProps> = React.memo(
  ({
    id,
    title,
    description,
    srSummary,
    controls,
    footerMetrics,
    tableHeaders,
    tableRows,
    children,
  }) => {
    const [showDataTable, setShowDataTable] = useState(false);

    return (
      <section
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-desc`}
        className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-xs p-5 flex flex-col min-w-0 overflow-hidden"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800/80">
          <div className="min-w-0">
            <h3
              id={`${id}-title`}
              className="text-base font-semibold text-slate-900 dark:text-slate-50"
            >
              {title}
            </h3>
            <p
              id={`${id}-desc`}
              className="mt-0.5 text-xs text-slate-600 dark:text-slate-400"
            >
              {description}
            </p>
            <p className="sr-only">{srSummary}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {controls}
            {tableHeaders && tableRows && (
              <button
                type="button"
                onClick={() => setShowDataTable((prev) => !prev)}
                aria-expanded={showDataTable}
                aria-label={`${showDataTable ? "Chart View" : "Data Table"} for ${title}`}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  showDataTable
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 dark:bg-slate-800/80 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-800"
                }`}
              >
                <Table className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{showDataTable ? "Chart View" : "Data Table"}</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 w-full min-w-0">
          {showDataTable && tableHeaders && tableRows ? (
            <div className="h-[300px] overflow-auto rounded-lg border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-xs border-collapse">
                <caption className="sr-only">{title} tabular dataset</caption>
                <thead className="bg-slate-50 dark:bg-slate-800/90 sticky top-0">
                  <tr>
                    {tableHeaders.map((header) => (
                      <th
                        key={header}
                        scope="col"
                        className="px-3 py-2.5 font-semibold text-slate-700 dark:text-slate-200 border-b border-slate-200 dark:border-slate-700"
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {tableRows.map((row, rIdx) => (
                    <tr
                      key={rIdx}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                    >
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className="px-3 py-2 text-slate-700 dark:text-slate-300 tabular-nums"
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div
              role="region"
              aria-label={`${title} visualization`}
              className="w-full h-[300px] min-w-0"
            >
              {children}
            </div>
          )}
        </div>

        {footerMetrics && footerMetrics.length > 0 && (
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 grid grid-cols-2 sm:grid-cols-3 gap-3">
            {footerMetrics.map((metric) => (
              <div
                key={metric.label}
                className="bg-slate-50/80 dark:bg-slate-800/40 rounded-lg px-3 py-2 border border-slate-100 dark:border-slate-800"
              >
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {metric.label}
                </p>
                <div className="mt-0.5 flex items-baseline gap-2">
                  <span className="text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                    {metric.value}
                  </span>
                  {metric.delta && (
                    <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400 tabular-nums">
                      {metric.delta}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    );
  }
);

ChartCard.displayName = "ChartCard";
