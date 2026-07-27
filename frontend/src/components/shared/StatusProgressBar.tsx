import React from 'react';

const STAGES = [
  { key: 'draft', label: 'Draft', short: 'Draft' },
  { key: 'logged', label: 'Logged', short: 'Logged' },
  { key: 'under_investigation', label: 'Under QA Investigation', short: 'QA Invest.' },
  { key: 'capa_issued', label: 'CAPA Issued', short: 'CAPA' },
  { key: 'closed', label: 'Closed', short: 'Closed' },
];

const STATUS_INDEX: Record<string, number> = {
  draft: 0, logged: 1, under_investigation: 2, capa_issued: 3, closed: 4,
};

interface StatusProgressBarProps {
  currentStatus: string;
  onAdvance?: (newStatus: string) => void;
  loading?: boolean;
}

export const StatusProgressBar: React.FC<StatusProgressBarProps> = ({
  currentStatus,
  onAdvance,
  loading = false,
}) => {
  const currentIdx = STATUS_INDEX[currentStatus] ?? 0;

  return (
    <div className="w-full">
      <div className="flex items-center">
        {STAGES.map((stage, idx) => {
          const isPast = idx < currentIdx;
          const isCurrent = idx === currentIdx;
          const isNext = idx === currentIdx + 1;
          const isFuture = idx > currentIdx;

          return (
            <React.Fragment key={stage.key}>
              {/* Stage node */}
              <div className="flex flex-col items-center flex-shrink-0">
                <button
                  onClick={() => isNext && onAdvance && onAdvance(stage.key)}
                  disabled={!isNext || !onAdvance || loading}
                  title={isNext ? `Advance to: ${stage.label}` : stage.label}
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all duration-200
                    ${isPast ? 'bg-brand-600 border-brand-600 text-white' : ''}
                    ${isCurrent ? 'bg-brand-600 border-brand-600 text-white ring-4 ring-brand-100' : ''}
                    ${isNext && onAdvance ? 'bg-white border-brand-400 text-brand-500 hover:bg-brand-50 cursor-pointer' : ''}
                    ${isFuture && !isNext ? 'bg-white border-gray-200 text-gray-300 cursor-default' : ''}
                  `}
                >
                  {isPast ? '✓' : idx + 1}
                </button>
                <span className={`mt-1 text-[9px] font-semibold text-center max-w-[48px] leading-tight
                  ${isCurrent ? 'text-brand-600' : isPast ? 'text-gray-500' : 'text-gray-300'}
                `}>
                  {stage.short}
                </span>
              </div>

              {/* Connector */}
              {idx < STAGES.length - 1 && (
                <div className={`flex-1 h-0.5 mx-1 transition-all duration-300
                  ${idx < currentIdx ? 'bg-brand-600' : 'bg-gray-200'}
                `} />
              )}
            </React.Fragment>
          );
        })}
      </div>
      {onAdvance && currentIdx < STAGES.length - 1 && (
        <p className="text-center text-[10px] text-gray-400 mt-3">
          Click the next stage to advance the complaint status
        </p>
      )}
    </div>
  );
};
