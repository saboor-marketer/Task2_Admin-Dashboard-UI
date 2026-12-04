import React, { useState, useMemo } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { MonthlyProjectMetric, ThemeMode } from "../../types/dashboard";
import { ChartCard } from "../ui/ChartCard";
import { FilterDropdown } from "../ui/FilterDropdown";

interface ProjectAnalyticsChartProps {
  data: MonthlyProjectMetric[];
  theme: ThemeMode;
}

export const ProjectAnalyticsChart: React.FC<ProjectAnalyticsChartProps> =
  React.memo(({ data, theme }) => {
    const [period, setPeriod] = useState<string>("ALL");
    const [chartType, setChartType] = useState<"area" | "line">("area");

    const filteredData = useMemo(() => {
      if (period === "H1") return data.filter((d) => d.half === "H1");
      if (period === "H2") return data.filter((d) => d.half === "H2");
      if (period === "Q1" || period === "Q2" || period === "Q3" || period === "Q4") {
        return data.filter((d) => d.quarter === period);
      }
      return data;
    }, [data, period]);

    const totals = useMemo(() => {
      const totalCompleted = filteredData.reduce((acc, d) => acc + d.completed, 0);
      const avgOngoing = Math.round(
        filteredData.reduce((acc, d) => acc + d.ongoing, 0) /
          Math.max(1, filteredData.length)
      );
      const avgVelocity = Math.round(
        filteredData.reduce((acc, d) => acc + d.velocity, 0) /
          Math.max(1, filteredData.length)
      );
      return { totalCompleted, avgOngoing, avgVelocity };
    }, [filteredData]);

    const isDark = theme === "dark";
    const axisColor = isDark ? "#94A3B8" : "#475569";
    const gridColor = isDark ? "#1E293B" : "#E2E8F0";

    const tableRows = useMemo(
      () =>
        filteredData.map((row) => [
          row.fullMonth,
          row.completed,
          row.ongoing,
          `${row.velocity}%`,
        ]),
      [filteredData]
    );

    const controls = (
      <div className="flex flex-wrap items-center gap-2">
        <div
          role="group"
          aria-label="Chart visualization style"
          className="inline-flex rounded-lg border border-slate-300 dark:border-slate-700 p-0.5 bg-slate-100 dark:bg-slate-800/90"
        >
          <button
            type="button"
            onClick={() => setChartType("area")}
            aria-pressed={chartType === "area"}
            className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              chartType === "area"
                ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-2xs"
                : "text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            Area
          </button>
          <button
            type="button"
            onClick={() => setChartType("line")}
            aria-pressed={chartType === "line"}
            className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              chartType === "line"
                ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-2xs"
                : "text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            Line
          </button>
        </div>

        <FilterDropdown
          id="project-chart-period"
          label="Period"
          showIcon={false}
          value={period}
          onChange={setPeriod}
          options={[
            { label: "Full Year (12M)", value: "ALL" },
            { label: "H1 (Jan - Jun)", value: "H1" },
            { label: "H2 (Jul - Dec)", value: "H2" },
            { label: "Q1 (Jan - Mar)", value: "Q1" },
            { label: "Q2 (Apr - Jun)", value: "Q2" },
            { label: "Q3 (Jul - Sep)", value: "Q3" },
            { label: "Q4 (Oct - Dec)", value: "Q4" },
          ]}
        />
      </div>
    );

    return (
      <ChartCard
        id="project-analytics"
        title="Project Analytics"
        description="Monthly delivery velocity comparing completed milestones against ongoing projects"
        srSummary={`Project analytics chart showing ${filteredData.length} months. Total completed projects: ${totals.totalCompleted}. Average ongoing projects per month: ${totals.avgOngoing}.`}
        controls={controls}
        tableHeaders={["Month", "Completed Projects", "Ongoing Projects", "SLA Velocity"]}
        tableRows={tableRows}
        footerMetrics={[
          {
            label: "Completed (Period)",
            value: `${totals.totalCompleted} projects`,
            delta: "+19.6%",
          },
          {
            label: "Avg. Active Load",
            value: `${totals.avgOngoing} / mo`,
            delta: "+8.4%",
          },
          {
            label: "On-Time SLA Rate",
            value: `${totals.avgVelocity}%`,
            delta: "+2.1%",
          },
        ]}
      >
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          {chartType === "area" ? (
            <AreaChart
              data={filteredData}
              margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
            >
              <defs>
                <linearGradient id="colorOngoing" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563EB" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#2563EB" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={gridColor}
                vertical={false}
              />
              <XAxis
                dataKey="month"
                stroke={axisColor}
                tick={{ fill: axisColor, fontSize: 12 }}
                axisLine={{ stroke: gridColor }}
                tickLine={false}
              />
              <YAxis
                stroke={axisColor}
                tick={{ fill: axisColor, fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? "#0F172A" : "#FFFFFF",
                  borderColor: isDark ? "#334155" : "#CBD5E1",
                  borderRadius: "0.75rem",
                  color: isDark ? "#F8FAFC" : "#0F172A",
                  fontSize: "12px",
                  boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.15)",
                }}
                labelFormatter={(label, payload) => {
                  const item = payload?.[0]?.payload as MonthlyProjectMetric | undefined;
                  return item ? `${item.fullMonth} (${item.quarter})` : String(label);
                }}
              />
              <Legend
                verticalAlign="top"
                height={32}
                iconType="circle"
                wrapperStyle={{ fontSize: "12px", color: axisColor }}
              />
              <Area
                type="monotone"
                dataKey="ongoing"
                name="Ongoing Projects"
                stroke="#2563EB"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#colorOngoing)"
                isAnimationActive={false}
              />
              <Area
                type="monotone"
                dataKey="completed"
                name="Completed Projects"
                stroke="#10B981"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#colorCompleted)"
                isAnimationActive={false}
              />
            </AreaChart>
          ) : (
            <LineChart
              data={filteredData}
              margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={gridColor}
                vertical={false}
              />
              <XAxis
                dataKey="month"
                stroke={axisColor}
                tick={{ fill: axisColor, fontSize: 12 }}
                axisLine={{ stroke: gridColor }}
                tickLine={false}
              />
              <YAxis
                stroke={axisColor}
                tick={{ fill: axisColor, fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? "#0F172A" : "#FFFFFF",
                  borderColor: isDark ? "#334155" : "#CBD5E1",
                  borderRadius: "0.75rem",
                  color: isDark ? "#F8FAFC" : "#0F172A",
                  fontSize: "12px",
                }}
              />
              <Legend
                verticalAlign="top"
                height={32}
                iconType="circle"
                wrapperStyle={{ fontSize: "12px", color: axisColor }}
              />
              <Line
                type="monotone"
                dataKey="ongoing"
                name="Ongoing Projects"
                stroke="#2563EB"
                strokeWidth={2.5}
                dot={{ r: 3.5, fill: "#2563EB" }}
                activeDot={{ r: 5 }}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="completed"
                name="Completed Projects"
                stroke="#10B981"
                strokeWidth={2.5}
                dot={{ r: 3.5, fill: "#10B981" }}
                activeDot={{ r: 5 }}
                isAnimationActive={false}
              />
            </LineChart>
          )}
        </ResponsiveContainer>
      </ChartCard>
    );
  });

ProjectAnalyticsChart.displayName = "ProjectAnalyticsChart";
