import React from "react";
import { AlertCircle } from "lucide-react";

interface BaseFieldProps {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  helperText?: string;
  className?: string;
}

interface InputFieldProps extends BaseFieldProps {
  as?: "input";
  type?: "text" | "email" | "number" | "date" | "range";
  value: string | number;
  onChange: (value: string) => void;
  placeholder?: string;
  min?: number;
  max?: number;
  step?: number;
}

interface SelectFieldProps extends BaseFieldProps {
  as: "select";
  value: string;
  onChange: (value: string) => void;
  options: { label: string; value: string }[];
}

interface TextareaFieldProps extends BaseFieldProps {
  as: "textarea";
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}

export type FormInputProps =
  | InputFieldProps
  | SelectFieldProps
  | TextareaFieldProps;

export const FormInput: React.FC<FormInputProps> = (props) => {
  const { id, label, required, error, helperText, className = "" } = props;
  const errorId = `${id}-error`;
  const helperId = `${id}-helper`;

  const baseInputClasses = `w-full rounded-lg border px-3 py-2 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-900 placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-colors ${
    error
      ? "border-red-600 dark:border-red-500 focus:border-red-600"
      : "border-slate-300 dark:border-slate-700 focus:border-blue-600 dark:focus:border-blue-400"
  }`;

  return (
    <div className={`space-y-1.5 ${className}`}>
      <label
        htmlFor={id}
        className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
      >
        {label}
        {required && (
          <span className="ml-1 text-red-600 dark:text-red-400" aria-hidden="true">
            *
          </span>
        )}
      </label>

      {props.as === "select" ? (
        <select
          id={id}
          value={props.value}
          onChange={(e) => props.onChange(e.target.value)}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : helperText ? helperId : undefined}
          className={baseInputClasses}
        >
          {props.options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : props.as === "textarea" ? (
        <textarea
          id={id}
          rows={props.rows || 3}
          value={props.value}
          onChange={(e) => props.onChange(e.target.value)}
          placeholder={props.placeholder}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : helperText ? helperId : undefined}
          className={baseInputClasses}
        />
      ) : (
        <input
          id={id}
          type={props.type || "text"}
          value={props.value}
          onChange={(e) => props.onChange(e.target.value)}
          placeholder={props.placeholder}
          min={props.min}
          max={props.max}
          step={props.step}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : helperText ? helperId : undefined}
          className={baseInputClasses}
        />
      )}

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="flex items-center gap-1.5 text-xs font-medium text-red-700 dark:text-red-400"
        >
          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : helperText ? (
        <p id={helperId} className="text-xs text-slate-600 dark:text-slate-400">
          {helperText}
        </p>
      ) : null}
    </div>
  );
};
