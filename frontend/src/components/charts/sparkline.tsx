import React from 'react';
import { LineChart, Line, ResponsiveContainer, YAxis } from 'recharts';

export interface SparklineProps {
  data: number[];
  color?: string;
  height?: number;
  width?: number | string;
}

export function Sparkline({ 
  data, 
  color = "#10b981", 
  height = 40,
  width = "100%"
}: SparklineProps) {
  if (!data || data.length === 0) return null;

  const chartData = data.map((val, i) => ({ value: val, index: i }));
  
  // Calculate domain to add some padding top/bottom so line isn't cut off
  const min = Math.min(...data);
  const max = Math.max(...data);
  const padding = (max - min) * 0.1;

  return (
    <div style={{ width, height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <YAxis domain={[min - padding, max + padding]} hide />
          <Line 
            type="monotone" 
            dataKey="value" 
            stroke={color} 
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
