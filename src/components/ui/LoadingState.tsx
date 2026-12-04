import React from "react";

interface LoadingStateProps {
  rows?: number;
  label?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = React.memo(
  ({ rows = 5, label = "Loading records..." }) => {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-busy="true"
        className="w-full p-4 space-y-3"
      >
        <span className="sr-only">{label}</span>
        {Array.from({ length: rows }).map((_, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between gap-4 py-2.5 px-3 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 animate-pulse"
          >
            <div className="flex items-center gap-3 w-1/3">
              <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 shrink-0" />
              <div className="space-y-1.5 w-full">
                <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
                <div className="h-2.5 bg-slate-200/70 dark:bg-slate-700/70 rounded w-1/2" />
              </div>
            </div>
            <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/5 hidden sm:block" />
            <div className="h-5 bg-slate-200 dark:bg-slate-700 rounded-full w-20" />
            <div className="h-7 bg-slate-200 dark:bg-slate-700 rounded w-16" />
          </div>
        ))}
      </div>
    );
  }
);

LoadingState.displayName = "LoadingState";
