"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BaseChart, CHART_COLORS, CHART_CONFIG } from "./base-chart";

interface StudentStatusChartProps {
  activeStudents: number;
  completedStudents: number;
  dropoutStudents: number;
  totalEnrolledStudents: number;
}

/**
 * Gráfico de barras mostrando status dos alunos
 * Métrica QUANTITATIVA - mostra volume por categoria de status
 */
export function StudentStatusChart({
  activeStudents,
  completedStudents,
  dropoutStudents,
  totalEnrolledStudents,
}: StudentStatusChartProps) {
  const data = [
    {
      status: "Ativos",
      count: activeStudents,
      percentage:
        totalEnrolledStudents > 0
          ? ((activeStudents / totalEnrolledStudents) * 100).toFixed(1)
          : "0",
      color: CHART_COLORS.primary,
    },
    {
      status: "Concluídos",
      count: completedStudents,
      percentage:
        totalEnrolledStudents > 0
          ? ((completedStudents / totalEnrolledStudents) * 100).toFixed(1)
          : "0",
      color: CHART_COLORS.success,
    },
    {
      status: "Evadidos",
      count: dropoutStudents,
      percentage:
        totalEnrolledStudents > 0
          ? ((dropoutStudents / totalEnrolledStudents) * 100).toFixed(1)
          : "0",
      color: CHART_COLORS.warning,
    },
  ];

  if (totalEnrolledStudents === 0) {
    return (
      <div className="flex items-center justify-center h-[300px] bg-gray-50 rounded-lg">
        <div className="text-center">
          <p className="text-gray-500 text-sm mb-1">Sem dados de status</p>
          <p className="text-gray-400 text-xs">Não há alunos matriculados</p>
        </div>
      </div>
    );
  }

  // biome-ignore lint/suspicious/noExplicitAny: Tipagem complexa ignorada
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const tooltipData = payload[0].payload;
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-semibold text-gray-900 mb-2">
            {tooltipData.status}
          </p>
          <p className="text-sm text-gray-600">
            Quantidade:{" "}
            <span className="font-semibold">{tooltipData.count}</span>
          </p>
          <p className="text-sm text-gray-600">
            Percentual:{" "}
            <span className="font-semibold">{tooltipData.percentage}%</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <BaseChart height={300}>
      <BarChart data={data} margin={CHART_CONFIG.margin}>
        <CartesianGrid strokeDasharray="3 3" stroke={CHART_CONFIG.gridStroke} />
        <XAxis
          dataKey="status"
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
          wrapperStyle={{ fontSize: "14px", paddingTop: "10px" }}
          iconType="circle"
        />
        <Bar dataKey="count" name="Quantidade de Alunos" radius={[8, 8, 0, 0]}>
          {data.map((entry) => (
            <Cell key={entry.status} fill={entry.color} />
          ))}
        </Bar>
      </BarChart>
    </BaseChart>
  );
}
