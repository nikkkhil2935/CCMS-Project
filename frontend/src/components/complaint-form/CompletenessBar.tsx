import React from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

interface CompletenessBarProps {
  score: number;
}

export const CompletenessBar: React.FC<CompletenessBarProps> = ({ score }) => {
  const getBarColor = (s: number) => {
    if (s >= 80) return 'bg-emerald-500';
    if (s >= 50) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  return (
    <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs space-y-2">
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center space-x-1.5 font-semibold text-gray-700">
          {score >= 80 ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          ) : (
            <AlertCircle className="w-4 h-4 text-amber-500" />
          )}
          <span>Regulatory Completeness Score</span>
        </div>
        <span className="font-mono font-bold text-sm text-gray-900">{score}%</span>
      </div>

      <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-500 rounded-full ${getBarColor(score)}`}
          style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
        />
      </div>

      <p className="text-[11px] text-gray-500">
        {score < 100
          ? 'Provide additional product, batch, or reporter details to complete the regulatory record.'
          : 'All 10 regulatory fields required under 21 CFR 211.198 are fully populated.'}
      </p>
    </div>
  );
};
