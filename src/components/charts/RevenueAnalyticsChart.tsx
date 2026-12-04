import React, { useState, useMemo } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { MonthlyRevenueMetric, ThemeMode } from "../../types/dashboard";
import { ChartCard } from "../ui/ChartCard";
import { FilterDropdown } from "../ui/FilterDropdown";

interface RevenueAnalyticsChartProps {
  data: MonthlyRevenueMetric[];
  theme: ThemeMode;
}

const formatCurrency = (val: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(val);

export const RevenueAnalyticsChart: React.FC<RevenueAnalyticsChartProps> =
  React.memo(({ data, theme }) => {
    const [monthFilter, setMonthFilter] = useState<string>("ALL");

    const filteredData = useMemo(() => {
      if (monthFilter === "ALL") return data;
      if (monthFilter === "H1" || monthFilter === "H2") {
        return data.filter((d) => d.half === monthFilter);
      }
      if (
        monthFilter === "Q1" ||
        monthFilter === "Q2" ||
        monthFilter === "Q3" ||
        monthFilter === "Q4"
      ) {
        return data.filter((d) => d.quarter === monthFilter);
      }
      return data.filter((d) => d.month === monthFilter);
    }, [data, monthFilter]);

    const summary = useMemo(() => {
      const totalRevenue = filteredData.reduce((acc, d) => acc + d.revenue, 0);
      const totalTarget = filteredData.reduce((acc, d) => acc + d.target, 0);
      const totalRecurring = filteredData.reduce(
        (acc, d) => acc + d.recurring,
        0
      );
      const variancePct =
        totalTarget > 0
          ? (((totalRevenue - totalTarget) / totalTarget) * 100).toFixed(1)
          : "0.0";
      return { totalRevenue, totalTarget, totalRecurring, variancePct };
    }, [filteredData]);

    const isDark = theme === "dark";
    const axisColor = isDark ? "#94A3B8" : "#475569";
    const gridColor = isDark ? "#1E293B" : "#E2E8F0";

    const tableRows = useMemo(
      () =>
        filteredData.map((row) => [
          row.fullMonth,
          formatCurrency(row.revenue),
          formatCurrency(row.target),
          formatCurrency(row.recurring),
        ]),
      [filteredData]
    );

    const controls = (
      <FilterDropdown
        id="revenue-month-filter"
        label="Month Filter"
        value={monthFilter}
        onChange={setMonthFilter}
        options={[
          { label: "All Months (Jan - Dec)", value: "ALL" },
          { label: "H1 (Jan - Jun)", value: "H1" },
          { label: "H2 (Jul - Dec)", value: "H2" },
          { label: "Q1 (Jan - Mar)", value: "Q1" },
          { label: "Q2 (Apr - Jun)", value: "Q2" },
          { label: "Q3 (Jul - Sep)", value: "Q3" },
          { label: "Q4 (Oct - Dec)", value: "Q4" },
          ...data.map((m) => ({
            label: `${m.fullMonth}`,
            value: m.month,
          })),
        ]}
      />
    );

    return (
      <ChartCard
        id="revenue-analytics"
        title="Revenue Analytics"
        description="Monthly recognized revenue compared against forecast target"
        srSummary={`Revenue analytics bar chart showing ${
          filteredData.length
        } month(s). Total recognized revenue: ${formatCurrency(
          summary.totalRevenue
        )}, beating target by ${summary.variancePct}%.`}
        controls={controls}
        tableHeaders={[
          "Month",
          "Actual Revenue",
          "Target Forecast",
          "Recurring Retainer",
        ]}
        tableRows={tableRows}
        footerMetrics={[
          {
            label: "Recognized Revenue",
            value: formatCurrency(summary.totalRevenue),
            delta: `+${summary.variancePct}% vs target`,
          },
          {
            label: "Forecast Target",
            value: formatCurrency(summary.totalTarget),
          },
          {
            label: "Recurring Retainers",
            value: formatCurrency(summary.totalRecurring),
            delta: "64% ARR mix",
          },
        ]}
      >
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <BarChart
            data={filteredData}
            margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
            barGap={4}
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
              tickFormatter={(v: number) => `$${Math.round(v / 1000)}k`}
            />
            <Tooltip
              cursor={{
                fill: isDark
                  ? "rgba(51, 65, 85, 0.35)"
                  : "rgba(226, 232, 240, 0.55)",
              }}
              contentStyle={{
                backgroundColor: isDark ? "#0F172A" : "#FFFFFF",
                borderColor: isDark ? "#334155" : "#CBD5E1",
                borderRadius: "0.75rem",
                color: isDark ? "#F8FAFC" : "#0F172A",
                fontSize: "12px",
                boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.15)",
              }}
              formatter={(value) => {
                const num = Array.isArray(value) ? Number(value[0]) : Number(value ?? 0);
                return formatCurrency(num);
              }}
              labelFormatter={(label, payload) => {
                const item = payload?.[0]?.payload as
                  | MonthlyRevenueMetric
                  | undefined;
                return item
                  ? `${item.fullMonth} (${item.quarter})`
                  : String(label);
              }}
            />
            <Legend
              verticalAlign="top"
              height={32}
              iconType="circle"
              wrapperStyle={{ fontSize: "12px", color: axisColor }}
            />
            <Bar
              dataKey="revenue"
              name="Actual Revenue"
              fill="#2563EB"
              radius={[4, 4, 0, 0]}
              maxBarSize={32}
              isAnimationActive={false}
            />
            <Bar
              dataKey="target"
              name="Target Forecast"
              fill={isDark ? "#475569" : "#94A3B8"}
              radius={[4, 4, 0, 0]}
              maxBarSize={32}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    );
  });

RevenueAnalyticsChart.displayName = "RevenueAnalyticsChart";
