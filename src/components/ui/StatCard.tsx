import React from "react";
import { TrendingUp, TrendingDown, ArrowUpRight } from "lucide-react";

export interface StatCardProps {
  title: string;
  value: string;
  changePercent: string;
  isPositive?: boolean;
  comparisonText: string;
  subtitle?: string;
  icon: React.ReactNode;
  accentColor?: "blue" | "emerald" | "indigo" | "amber";
  onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = React.memo(
  ({
    title,
    value,
    changePercent,
    isPositive = true,
    comparisonText,
    subtitle,
    icon,
    accentColor = "blue",
    onClick,
  }) => {
    const iconBgMap = {
      blue: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-400 dark:border-blue-800/70",
      emerald:
        "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800/70",
      indigo:
        "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-400 dark:border-indigo-800/70",
      amber:
        "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-400 dark:border-amber-800/70",
    };

    const content = (
      <>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              {title}
            </p>
            <p className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 tabular-nums">
              {value}
            </p>
          </div>
          <div
            className={`p-2.5 rounded-lg border shrink-0 transition-transform duration-150 group-hover:scale-105 ${iconBgMap[accentColor]}`}
            aria-hidden="true"
          >
            {icon}
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold border tabular-nums ${
                isPositive
                  ? "bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800"
                  : "bg-red-50 text-red-800 border-red-300 dark:bg-red-950/70 dark:text-red-300 dark:border-red-800"
              }`}
            >
              {isPositive ? (
                <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <TrendingDown className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{changePercent}</span>
              <span className="sr-only">
                {isPositive ? "increase" : "decrease"}
              </span>
            </span>
            <span className="text-xs text-slate-600 dark:text-slate-400">
              {comparisonText}
            </span>
          </div>

          {subtitle && (
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400 flex items-center gap-0.5">
              {subtitle}
              {onClick && (
                <ArrowUpRight
                  className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                  aria-hidden="true"
                />
              )}
            </span>
          )}
        </div>
      </>
    );

    if (onClick) {
      return (
        <button
          type="button"
          onClick={onClick}
          className="group w-full text-left bg-white dark:bg-[#111827] rounded-xl p-5 border border-slate-200/90 dark:border-slate-800 shadow-xs hover:border-blue-500/50 dark:hover:border-blue-500/50 hover:shadow-md transition-all duration-150 cursor-pointer"
        >
          {content}
        </button>
      );
    }

    return (
      <article className="group bg-white dark:bg-[#111827] rounded-xl p-5 border border-slate-200/90 dark:border-slate-800 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-150">
        {content}
      </article>
    );
  }
);

StatCard.displayName = "StatCard";
