import React from "react";
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  Sparkles,
  PauseCircle,
  Calendar,
} from "lucide-react";

export type BadgeVariant =
  | "Active"
  | "Onboarding"
  | "Inactive"
  | "In Progress"
  | "Completed"
  | "At Risk"
  | "Planned"
  | "Available"
  | "In Focus"
  | "On Leave"
  | "High"
  | "Medium"
  | "Low";

interface StatusBadgeProps {
  status: BadgeVariant | string;
  size?: "sm" | "md";
}

export const StatusBadge: React.FC<StatusBadgeProps> = React.memo(
  ({ status, size = "sm" }) => {
    const getConfig = (s: string) => {
      switch (s) {
        case "Active":
        case "Completed":
        case "Available":
          return {
            classes:
              "bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800",
            Icon: CheckCircle2,
          };
        case "In Progress":
        case "In Focus":
          return {
            classes:
              "bg-blue-50 text-blue-800 border-blue-300 dark:bg-blue-950/70 dark:text-blue-300 dark:border-blue-800",
            Icon: Clock,
          };
        case "Onboarding":
        case "Medium":
          return {
            classes:
              "bg-amber-50 text-amber-900 border-amber-300 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800",
            Icon: Sparkles,
          };
        case "At Risk":
        case "High":
          return {
            classes:
              "bg-red-50 text-red-800 border-red-300 dark:bg-red-950/70 dark:text-red-300 dark:border-red-800",
            Icon: AlertTriangle,
          };
        case "Planned":
        case "Low":
          return {
            classes:
              "bg-indigo-50 text-indigo-800 border-indigo-300 dark:bg-indigo-950/70 dark:text-indigo-300 dark:border-indigo-800",
            Icon: Calendar,
          };
        case "Inactive":
        case "On Leave":
        default:
          return {
            classes:
              "bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
            Icon: PauseCircle,
          };
      }
    };

    const { classes, Icon } = getConfig(status);
    const sizeClasses =
      size === "sm"
        ? "px-2.5 py-0.5 text-xs gap-1.5"
        : "px-3 py-1 text-xs gap-1.5";

    return (
      <span
        className={`inline-flex items-center font-medium rounded-full border ${sizeClasses} ${classes}`}
      >
        <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{status}</span>
      </span>
    );
  }
);

StatusBadge.displayName = "StatusBadge";
