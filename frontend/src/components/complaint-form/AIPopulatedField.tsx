import React, { useEffect, useState } from 'react';
import { Calendar, ChevronDown, Sparkles } from 'lucide-react';

interface AIPopulatedFieldProps {
  label: string;
  value: string | number | null | undefined;
  fieldKey: string;
  isUpdated?: boolean;
  type?: 'text' | 'textarea' | 'date' | 'select' | 'unit';
  unitLabel?: string;
  placeholder?: string;
}

export const AIPopulatedField: React.FC<AIPopulatedFieldProps> = ({
  label,
  value,
  fieldKey,
  isUpdated = false,
  type = 'text',
  unitLabel = 'kg',
  placeholder = 'Awaiting AI extraction...'
}) => {
  const [highlighting, setHighlighting] = useState(false);

  useEffect(() => {
    if (isUpdated) {
      setHighlighting(true);
      const timer = setTimeout(() => {
        setHighlighting(false);
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [isUpdated, value]);

  const displayVal = value !== null && value !== undefined && value !== '' ? String(value) : null;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
          <span>{label}</span>
          {displayVal && (
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 text-[10px] font-semibold text-brand-600 bg-brand-50 rounded border border-brand-100">
              <Sparkles className="w-2.5 h-2.5" /> AI
            </span>
          )}
        </label>
      </div>

      <div
        className={`w-full rounded-md border transition-all duration-300 flex items-center justify-between overflow-hidden ${
          highlighting
            ? 'bg-amber-50 border-amber-400 ring-2 ring-amber-200 text-gray-900'
            : 'bg-[#F9FAFB] border border-gray-200 text-gray-800'
        } ${type === 'textarea' ? 'min-h-[72px]' : 'h-10 px-3'}`}
      >
        {type === 'textarea' ? (
          <div className="w-full h-full p-2.5 text-xs">
            {displayVal ? (
              <p className="whitespace-pre-wrap leading-relaxed text-gray-900 font-medium">{displayVal}</p>
            ) : (
              <span className="text-gray-400 font-normal">{placeholder}</span>
            )}
          </div>
        ) : (
          <>
            <span className={`text-xs truncate flex-1 ${displayVal ? 'font-medium text-gray-900' : 'text-gray-400 font-normal'}`}>
              {displayVal || placeholder}
            </span>

            {type === 'date' && (
              <Calendar className="w-4 h-4 text-gray-400 shrink-0 ml-2" />
            )}

            {type === 'select' && (
              <ChevronDown className="w-4 h-4 text-gray-400 shrink-0 ml-2" />
            )}

            {type === 'unit' && (
              <div className="h-full bg-gray-100 border-l border-gray-200 px-3 flex items-center text-xs font-medium text-gray-500 shrink-0 -mr-3">
                {unitLabel}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
