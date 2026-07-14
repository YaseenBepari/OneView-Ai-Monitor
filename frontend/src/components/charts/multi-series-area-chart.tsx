import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export interface Series {
  key: string;
  name: string;
  color: string;
}

export interface MultiSeriesAreaChartProps {
  data: any[];
  xKey: string;
  series: Series[];
  height?: number;
  stacked?: boolean;
  valueFormatter?: (value: number) => string;
}

export function MultiSeriesAreaChart({ 
  data, 
  xKey, 
  series,
  height = 300, 
  stacked = true,
  valueFormatter = (val) => `$${val.toLocaleString()}`
}: MultiSeriesAreaChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center text-sm text-gray-500" style={{ height }}>
        No data available
      </div>
    );
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      // Sort payload by value descending to match visual stacking (often helpful)
      const sortedPayload = [...payload].sort((a, b) => b.value - a.value);
      
      const total = sortedPayload.reduce((sum, entry) => sum + entry.value, 0);

      return (
        <div className="rounded-lg border bg-white p-3 shadow-lg dark:border-slate-700 dark:bg-slate-800">
          <p className="mb-2 text-sm font-medium text-gray-900 dark:text-white border-b pb-2 dark:border-slate-700">
            {label}
          </p>
          <div className="space-y-1.5">
            {sortedPayload.map((entry, index) => (
              <div key={index} className="flex items-center justify-between gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
                  <span className="text-gray-600 dark:text-slate-300">{entry.name}</span>
                </div>
                <span className="font-medium text-gray-900 dark:text-white">
                  {valueFormatter(entry.value)}
                </span>
              </div>
            ))}
            {stacked && sortedPayload.length > 1 && (
              <div className="flex items-center justify-between gap-4 text-sm font-bold pt-2 mt-2 border-t dark:border-slate-700">
                <span className="text-gray-900 dark:text-white">Total</span>
                <span className="text-gray-900 dark:text-white">{valueFormatter(total)}</span>
              </div>
            )}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
          <defs>
            {series.map((s) => (
              <linearGradient key={`color-${s.key}`} id={`color-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={s.color} stopOpacity={0.3}/>
                <stop offset="95%" stopColor={s.color} stopOpacity={0}/>
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" className="dark:stroke-slate-700" />
          <XAxis 
            dataKey={xKey} 
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#6b7280', fontSize: 12 }}
            dy={10}
          />
          <YAxis 
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#6b7280', fontSize: 12 }}
            tickFormatter={(value) => {
              if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
              if (value >= 1000) return `$${(value / 1000).toFixed(1)}k`;
              return `$${value}`;
            }}
            width={60}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend verticalAlign="bottom" height={36} iconType="circle" />
          {series.map((s) => (
            <Area 
              key={s.key}
              type="monotone" 
              dataKey={s.key} 
              name={s.name}
              stackId={stacked ? "1" : undefined}
              stroke={s.color} 
              strokeWidth={2}
              fillOpacity={1} 
              fill={`url(#color-${s.key})`} 
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
