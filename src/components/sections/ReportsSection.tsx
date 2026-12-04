import React, { useState } from "react";
import {
  FileSpreadsheet,
  FileJson,
  CheckCircle2,
  TrendingUp,
  ShieldCheck,
  BarChart3,
} from "lucide-react";
import {
  Client,
  Project,
  MonthlyRevenueMetric,
} from "../../types/dashboard";

interface ReportsSectionProps {
  clients: Client[];
  projects: Project[];
  revenueData: MonthlyRevenueMetric[];
}

export const ReportsSection: React.FC<ReportsSectionProps> = React.memo(
  ({ clients, projects, revenueData }) => {
    const [exportMessage, setExportMessage] = useState<string | null>(null);

    const triggerDownload = (
      filename: string,
      content: string,
      mimeType: string
    ) => {
      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setExportMessage(`Successfully generated and downloaded ${filename}`);
      window.setTimeout(() => setExportMessage(null), 4000);
    };

    const handleExportClientsCSV = () => {
      const header = "ID,Name,Email,Company,Industry,Status,ActiveProjects,JoinDate\n";
      const rows = clients
        .map(
          (c) =>
            `"${c.id}","${c.name}","${c.email}","${c.company}","${c.industry}","${c.status}",${c.activeProjects},"${c.joinDate}"`
        )
        .join("\n");
      triggerDownload("vanguard-clients-report.csv", header + rows, "text/csv");
    };

    const handleExportProjectsCSV = () => {
      const header =
        "Code,ProjectName,Client,Category,StartDate,Deadline,BudgetUSD,ProgressPct,Status\n";
      const rows = projects
        .map(
          (p) =>
            `"${p.code}","${p.name}","${p.client}","${p.category}","${p.startDate}","${p.deadline}",${p.budget},${p.progress},"${p.status}"`
        )
        .join("\n");
      triggerDownload(
        "vanguard-projects-portfolio.csv",
        header + rows,
        "text/csv"
      );
    };

    const handleExportWorkspaceJSON = () => {
      const payload = JSON.stringify(
        {
          exportedAt: new Date().toISOString(),
          summary: {
            totalClients: clients.length,
            totalProjects: projects.length,
            annualRevenue: revenueData.reduce((acc, r) => acc + r.revenue, 0),
          },
          clients,
          projects,
          revenueData,
        },
        null,
        2
      );
      triggerDownload(
        "vanguard-executive-audit.json",
        payload,
        "application/json"
      );
    };

    const totalBudget = projects.reduce((acc, p) => acc + p.budget, 0);
    const avgCompletion = Math.round(
      projects.reduce((acc, p) => acc + p.progress, 0) /
        Math.max(1, projects.length)
    );

    return (
      <section
        aria-labelledby="reports-heading"
        className="space-y-6"
      >
        <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-xs p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2
                id="reports-heading"
                className="text-lg font-bold text-slate-900 dark:text-slate-50"
              >
                Executive Reports &amp; Compliance Exports
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Generate audit-ready CSV spreadsheets and JSON snapshots of client accounts, project budgets, and financial performance.
              </p>
            </div>
          </div>

          {exportMessage && (
            <div
              role="status"
              aria-live="polite"
              className="mt-4 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center gap-2 text-xs font-medium text-emerald-900 dark:text-emerald-200"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{exportMessage}</span>
            </div>
          )}

          <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
            <article className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/50 flex flex-col justify-between gap-4">
              <div>
                <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/80 border border-blue-200 dark:border-blue-800 flex items-center justify-center text-blue-700 dark:text-blue-300 mb-3">
                  <FileSpreadsheet className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Clients Directory CSV
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  Includes {clients.length} enterprise client accounts, primary contacts, status tiers, and onboarding dates.
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportClientsCSV}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-colors cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
                <span>Download Clients CSV</span>
              </button>
            </article>

            <article className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/50 flex flex-col justify-between gap-4">
              <div>
                <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-950/80 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-700 dark:text-emerald-300 mb-3">
                  <BarChart3 className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Projects Portfolio CSV
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  Full breakdown of {projects.length} projects totaling $
                  {totalBudget.toLocaleString("en-US")} in contracted value ({avgCompletion}% avg completion).
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportProjectsCSV}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-colors cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
                <span>Download Projects CSV</span>
              </button>
            </article>

            <article className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/50 flex flex-col justify-between gap-4">
              <div>
                <div className="w-9 h-9 rounded-lg bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center text-indigo-700 dark:text-indigo-300 mb-3">
                  <FileJson className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Full Workspace Audit JSON
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  Complete machine-readable JSON snapshot including 12-month revenue analytics, client roster, and milestones.
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportWorkspaceJSON}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                <FileJson className="w-4 h-4" aria-hidden="true" />
                <span>Export Audit JSON</span>
              </button>
            </article>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800">
              <TrendingUp
                className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Q4 Delivery Efficiency Benchmark
                </h3>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                  98.4% of contracted milestones were delivered within SLA targets across active FinTech and Cloud accounts.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800">
              <ShieldCheck
                className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  SOC 2 Type II &amp; WCAG 2.2 AA Verified
                </h3>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                  All client data tables, audit logs, and analytics exports adhere to enterprise governance standards.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }
);

ReportsSection.displayName = "ReportsSection";
