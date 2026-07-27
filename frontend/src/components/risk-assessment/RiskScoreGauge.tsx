import React from 'react';

interface RiskScoreGaugeProps {
  score: number | null;
}

export const RiskScoreGauge: React.FC<RiskScoreGaugeProps> = ({ score }) => {
  const val = score || 0;
  
  const getColor = (s: number) => {
    if (s >= 75) return 'text-rose-600 border-rose-500 bg-rose-50';
    if (s >= 50) return 'text-amber-600 border-amber-500 bg-amber-50';
    return 'text-emerald-600 border-emerald-500 bg-emerald-50';
  };

  return (
    <div className="flex flex-col items-center justify-center">
      <div className={`w-16 h-16 rounded-full border-4 flex flex-col items-center justify-center ${getColor(val)} shadow-xs`}>
        <span className="text-xl font-extrabold font-mono leading-none">{val}</span>
        <span className="text-[9px] font-semibold uppercase tracking-wider text-gray-500 mt-0.5">/ 100</span>
      </div>
      <span className="text-[11px] font-medium text-gray-500 mt-1">Risk Score</span>
    </div>
  );
};
