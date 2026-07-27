import React from 'react';

type Severity = 'critical' | 'major' | 'minor' | null | undefined;

const CONFIG: Record<string, { bg: string; text: string; dot: string; label: string }> = {
  critical: { bg: 'bg-red-100', text: 'text-red-700', dot: 'bg-red-500', label: 'Critical' },
  major: { bg: 'bg-amber-100', text: 'text-amber-700', dot: 'bg-amber-500', label: 'Major' },
  minor: { bg: 'bg-emerald-100', text: 'text-emerald-700', dot: 'bg-emerald-500', label: 'Minor' },
};

interface SeverityBadgeProps {
  severity: Severity;
  size?: 'sm' | 'md';
}

export const SeverityBadge: React.FC<SeverityBadgeProps> = ({ severity, size = 'sm' }) => {
  if (!severity) return <span className="text-xs text-gray-400">—</span>;
  const cfg = CONFIG[severity] || { bg: 'bg-gray-100', text: 'text-gray-600', dot: 'bg-gray-400', label: severity };
  const px = size === 'md' ? 'px-2.5 py-1' : 'px-2 py-0.5';
  return (
    <span className={`inline-flex items-center gap-1.5 ${px} rounded-full text-xs font-bold ${cfg.bg} ${cfg.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
};

type Status = 'draft' | 'logged' | 'under_investigation' | 'capa_issued' | 'closed' | string | null | undefined;

const STATUS_CONFIG: Record<string, { bg: string; text: string; label: string }> = {
  draft: { bg: 'bg-gray-100', text: 'text-gray-600', label: 'Draft' },
  logged: { bg: 'bg-blue-100', text: 'text-blue-700', label: 'Logged' },
  under_investigation: { bg: 'bg-amber-100', text: 'text-amber-700', label: 'Under Investigation' },
  capa_issued: { bg: 'bg-purple-100', text: 'text-purple-700', label: 'CAPA Issued' },
  closed: { bg: 'bg-emerald-100', text: 'text-emerald-700', label: 'Closed' },
};

export const StatusBadge: React.FC<{ status: Status }> = ({ status }) => {
  if (!status) return <span className="text-xs text-gray-400">—</span>;
  const cfg = STATUS_CONFIG[status] || { bg: 'bg-gray-100', text: 'text-gray-600', label: status };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${cfg.bg} ${cfg.text}`}>
      {cfg.label}
    </span>
  );
};
