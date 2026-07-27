import React from 'react';

interface ProgressProps {
  value?: number;
  max?: number;
  className?: string;
  indicatorClassName?: string;
  'aria-label'?: string;
}

export const Progress: React.FC<ProgressProps> = ({
  value = 0,
  max = 100,
  className = '',
  indicatorClassName = '',
  'aria-label': ariaLabel = 'Loading'
}) => {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  return (
    <div
      role="progressbar"
      aria-label={ariaLabel}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      className={`relative w-full overflow-hidden rounded-full bg-gray-100 h-1.5 ${className}`}
    >
      <div
        className={`h-full bg-indigo-600 transition-all duration-300 ease-in-out rounded-full ${indicatorClassName}`}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
};

export const ProgressLabel: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <span className={`text-xs text-gray-700 font-medium ${className}`}>{children}</span>
);

export const ProgressValue: React.FC<{ value: number; className?: string }> = ({ value, className = '' }) => (
  <span className={`text-[11px] font-bold text-indigo-600 ${className}`}>{Math.round(value)}%</span>
);
