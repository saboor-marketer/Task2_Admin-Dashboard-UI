import React from "react";
import { Search, X } from "lucide-react";

interface SearchInputProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label: string;
  className?: string;
  shortcutHint?: string;
  inputRef?: React.RefObject<HTMLInputElement | null>;
}

export const SearchInput: React.FC<SearchInputProps> = React.memo(
  ({
    id,
    value,
    onChange,
    placeholder = "Search...",
    label,
    className = "",
    shortcutHint,
    inputRef,
  }) => {
    return (
      <div className={`relative ${className}`}>
        <label htmlFor={id} className="sr-only">
          {label}
        </label>
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
          <Search
            className="w-4 h-4 text-slate-500 dark:text-slate-400"
            aria-hidden="true"
          />
        </div>
        <input
          ref={inputRef}
          id={id}
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-label={label}
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-9 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:border-blue-600 dark:focus:border-blue-400 transition-colors"
        />
        {value ? (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label={`Clear ${label}`}
            className="absolute inset-y-0 right-0 flex items-center pr-2.5 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        ) : shortcutHint ? (
          <div
            className="pointer-events-none absolute inset-y-0 right-0 hidden sm:flex items-center pr-2.5"
            aria-hidden="true"
          >
            <kbd className="rounded border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-300">
              {shortcutHint}
            </kbd>
          </div>
        ) : null}
      </div>
    );
  }
);

SearchInput.displayName = "SearchInput";
