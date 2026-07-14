import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

export interface DonutChartProps {
  data: {
    name: string;
    value: number;
    color: string;
    pct?: number;
  }[];
  height?: number;
  innerRadius?: number | string;
  outerRadius?: number | string;
}

export function DonutChart({ 
  data, 
  height = 300,
  innerRadius = "60%",
  outerRadius = "80%"
}: DonutChartProps) {
  // Filter out zero values and format
  const chartData = data
    .filter(item => item.value > 0)
    .sort((a, b) => b.value - a.value);

  if (!chartData || chartData.length === 0) {
    return (
      <div className="flex items-center justify-center text-sm text-gray-500" style={{ height }}>
        No data available
      </div>
    );
  }

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="rounded-lg border bg-white p-3 shadow-lg dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center gap-2 mb-1">
            <div className="h-3 w-3 rounded-full" style={{ backgroundColor: data.color }} />
            <span className="font-medium text-gray-900 dark:text-white">{data.name}</span>
          </div>
          <div className="text-sm text-gray-500 dark:text-slate-400">
            ${data.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            {data.pct !== undefined && ` (${data.pct}%)`}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={innerRadius}
            outerRadius={outerRadius}
            paddingAngle={2}
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend verticalAlign="bottom" height={36} iconType="circle" />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
