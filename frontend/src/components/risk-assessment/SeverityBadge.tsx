import React from 'react';
import { AlertTriangle, AlertOctagon, Info } from 'lucide-react';
import { SeverityLevel } from '../../types/complaint';

interface SeverityBadgeProps {
  severity: SeverityLevel | string | null;
}

export const SeverityBadge: React.FC<SeverityBadgeProps> = ({ severity }) => {
  const sev = (severity || '').toLowerCase();

  if (sev === 'critical') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-rose-100 text-rose-800 border border-rose-300 uppercase tracking-wider">
        <AlertOctagon className="w-3.5 h-3.5 text-rose-600" /> Critical
      </span>
    );
  }
  if (sev === 'major') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300 uppercase tracking-wider">
        <AlertTriangle className="w-3.5 h-3.5 text-amber-600" /> Major
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 uppercase tracking-wider">
      <Info className="w-3.5 h-3.5 text-emerald-600" /> Minor
    </span>
  );
};
