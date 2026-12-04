import React from "react";
import { Filter } from "lucide-react";

export interface FilterOption {
  label: string;
  value: string;
}

interface FilterDropdownProps {
  id: string;
  label: string;
  value: string;
  options: FilterOption[];
  onChange: (value: string) => void;
  showIcon?: boolean;
  className?: string;
}

export const FilterDropdown: React.FC<FilterDropdownProps> = React.memo(
  ({
    id,
    label,
    value,
    options,
    onChange,
    showIcon = true,
    className = "",
  }) => {
    return (
      <div className={`inline-flex items-center gap-2 ${className}`}>
        <label
          htmlFor={id}
          className="text-xs font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1.5 whitespace-nowrap"
        >
          {showIcon && (
            <Filter
              className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400"
              aria-hidden="true"
            />
          )}
          <span>{label}:</span>
        </label>
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label={label}
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 focus:border-blue-600 dark:focus:border-blue-400 cursor-pointer transition-colors"
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    );
  }
);

FilterDropdown.displayName = "FilterDropdown";
