import React from 'react';
import { cn } from '../../lib/utils';

export type Granularity = 'day' | 'week' | 'month' | 'year';

interface TimeGranularitySwitcherProps {
  value: Granularity;
  onChange: (value: Granularity) => void;
  className?: string;
}

export function TimeGranularitySwitcher({
  value,
  onChange,
  className
}: TimeGranularitySwitcherProps) {
  const options: { label: string; value: Granularity }[] = [
    { label: 'Day', value: 'day' },
    { label: 'Week', value: 'week' },
    { label: 'Month', value: 'month' },
    { label: 'Year', value: 'year' },
  ];

  return (
    <div className={cn("inline-flex items-center rounded-md bg-gray-100 p-1 dark:bg-slate-800", className)}>
      {options.map((option) => (
        <button
          key={option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            "rounded-sm px-3 py-1.5 text-xs font-medium transition-all",
            value === option.value
              ? "bg-white text-gray-900 shadow-sm dark:bg-slate-700 dark:text-white"
              : "text-gray-500 hover:text-gray-900 dark:text-slate-400 dark:hover:text-white"
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
