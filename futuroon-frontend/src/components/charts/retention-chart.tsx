"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BaseChart, CHART_COLORS, CHART_CONFIG } from "./base-chart";

interface RetentionChartProps {
  data: AdminRetentionVsDropoutPoint[];
}

interface ChartPoint {
  month: string;
  completed: number;
  dropouts: number;
  active: number;
}

export function RetentionChart({ data }: RetentionChartProps) {
  const chartData: ChartPoint[] = data.map((point) => ({
    month: point.month,
    completed: point.completedStudents,
    dropouts: point.dropoutStudents,
    active: point.activeEnrollments,
  }));

  if (chartData.length === 0) {
    return (
      <div className="flex items-center justify-center h-75 bg-gray-50 rounded-lg">
        <div className="text-center">
          <p className="text-gray-500 text-sm mb-1">Sem dados de retenção</p>
          <p className="text-gray-400 text-xs">
            Não há informações para o período selecionado
          </p>
        </div>
      </div>
    );
  }

  const CustomTooltip = ({
    active,
    payload,
    label,
  }: {
    active?: boolean;
    payload?: Array<{ value: number; name: string; color: string }>;
    label?: string;
  }) => {
    if (active && payload && payload.length) {
      const total = payload.reduce((sum, entry) => sum + entry.value, 0);

      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-semibold text-gray-900 mb-2">{label}</p>
          {payload.map((entry) => (
            <p
              key={entry.name}
              className="text-sm"
              style={{ color: entry.color }}
            >
              {entry.name}: <span className="font-semibold">{entry.value}</span>
            </p>
          ))}
          <p className="text-sm text-gray-600 mt-1 pt-1 border-t">
            Total: <span className="font-semibold">{total}</span>
          </p>
        </div>
      );
    }

    return null;
  };

  return (
    <BaseChart height={350}>
      <BarChart data={chartData} margin={CHART_CONFIG.margin}>
        <CartesianGrid strokeDasharray="3 3" stroke={CHART_CONFIG.gridStroke} />
        <XAxis
          dataKey="month"
          stroke={CHART_CONFIG.axisStroke}
          style={{ fontSize: "12px", fontWeight: 500 }}
        />
        <YAxis
          stroke={CHART_CONFIG.axisStroke}
          style={{ fontSize: "12px" }}
          allowDecimals={false}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend
          wrapperStyle={{ fontSize: "14px", paddingTop: "20px" }}
          iconType="circle"
        />
        <Bar
          dataKey="completed"
          stackId="a"
          fill={CHART_COLORS.success}
          name="Concluídos"
          radius={[0, 0, 0, 0]}
        />
        <Bar
          dataKey="active"
          stackId="a"
          fill={CHART_COLORS.primary}
          name="Ativos"
          radius={[0, 0, 0, 0]}
        />
        <Bar
          dataKey="dropouts"
          stackId="a"
          fill={CHART_COLORS.danger}
          name="Evadidos"
          radius={[8, 8, 0, 0]}
        />
      </BarChart>
    </BaseChart>
  );
}
