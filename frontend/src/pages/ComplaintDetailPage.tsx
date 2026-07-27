import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addToast } from '../store/uiSlice';
import axios from 'axios';
import { SeverityBadge, StatusBadge } from '../components/shared/Badges';
import { StatusProgressBar } from '../components/shared/StatusProgressBar';
import {
  ArrowLeft, FileDown, Mail, ShieldAlert, AlertTriangle, CheckCircle2,
  Clock, User, Package, Hash, AlertOctagon, Loader2, Copy, Check, ChevronDown, ChevronUp, RefreshCw
} from 'lucide-react';

interface Complaint {
  id: string;
  complaint_number: string;
  product_name: string | null;
  product_strength: string | null;
  product_type: string | null;
  dosage_form: string | null;
  batch_number: string | null;
  manufacturing_date: string | null;
  expiry_date: string | null;
  affected_quantity: string | null;
  complaint_source: string | null;
  complaint_category: string | null;
  complaint_description: string | null;
  customer_name: string | null;
  customer_type: string | null;
  date_received: string | null;
  reported_by: string | null;
  severity: string | null;
  priority: string | null;
  risk_score: number | null;
  recommended_action: string | null;
  root_cause_hypothesis: string | null;
  regulatory_flag: boolean;
  capa_recommended: boolean;
  capa_suggestion: string | null;
  recall_risk: string | null;
  completeness_score: number;
  assessment_summary: string | null;
  status: string;
  source: string;
  created_at: string;
  updated_at: string;
  history: HistoryItem[];
}

interface HistoryItem {
  id: string;
  complaint_id: string;
  changed_by: string;
  change_type: string | null;
  field_name: string | null;
  old_value: string | null;
  new_value: string | null;
  change_reason: string | null;
  changed_at: string;
}

// ─── Field Row ───────────────────────────────────────────────────────────────────
const FieldRow: React.FC<{ label: string; value: React.ReactNode; mono?: boolean }> = ({ label, value, mono }) => (
  <div className="flex flex-col space-y-0.5">
    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{label}</span>
    <span className={`text-sm text-gray-800 ${mono ? 'font-mono' : 'font-medium'}`}>
      {value || <span className="text-gray-300">—</span>}
    </span>
  </div>
);

// ─── Section Card ────────────────────────────────────────────────────────────────
const SectionCard: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode; defaultOpen?: boolean }> = ({
  title, icon, children, defaultOpen = true
}) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-6 py-4 hover:bg-gray-50/50 transition"
      >
        <div className="flex items-center space-x-2">
          <div className="text-brand-600">{icon}</div>
          <h3 className="text-sm font-bold text-gray-900">{title}</h3>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
      </button>
      {open && <div className="px-6 pb-6">{children}</div>}
    </div>
  );
};

// ─── Risk Gauge ──────────────────────────────────────────────────────────────────
const RiskGauge: React.FC<{ score: number | null }> = ({ score }) => {
  if (!score) return <div className="text-gray-300 text-sm">No score</div>;
  const color = score >= 70 ? 'text-red-600' : score >= 40 ? 'text-amber-600' : 'text-emerald-600';
  const bg = score >= 70 ? 'bg-red-500' : score >= 40 ? 'bg-amber-500' : 'bg-emerald-500';
  return (
    <div className="flex items-center space-x-3">
      <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-700 ${bg}`} style={{ width: `${score}%` }} />
      </div>
      <span className={`text-xl font-extrabold ${color} w-10 text-right`}>{score}</span>
    </div>
  );
};

// ─── Timeline Event ──────────────────────────────────────────────────────────────
const TimelineEvent: React.FC<{ item: HistoryItem; isLast: boolean }> = ({ item, isLast }) => {
  const typeConfig: Record<string, { color: string; dot: string; icon: string }> = {
    created: { color: 'text-brand-700', dot: 'bg-brand-500', icon: '✦' },
    field_updated: { color: 'text-gray-600', dot: 'bg-gray-400', icon: '↻' },
    status_changed: { color: 'text-emerald-700', dot: 'bg-emerald-500', icon: '→' },
  };
  const cfg = typeConfig[item.change_type || 'field_updated'] || typeConfig.field_updated;

  return (
    <div className="flex space-x-4">
      {/* Dot + line */}
      <div className="flex flex-col items-center">
        <div className={`w-7 h-7 rounded-full ${cfg.dot} bg-opacity-20 border-2 border-current flex items-center justify-center text-xs font-bold ${cfg.color} shrink-0`}>
          {cfg.icon}
        </div>
        {!isLast && <div className="w-px flex-1 bg-gray-100 mt-1" />}
      </div>
      {/* Content */}
      <div className={`pb-5 ${isLast ? '' : ''}`}>
        <div className="flex items-center gap-2 mb-1">
          <span className={`text-xs font-bold ${cfg.color}`}>
            {item.change_type === 'created' ? 'Complaint Created' :
              item.change_type === 'status_changed' ? 'Status Changed' :
                `Field Updated: ${(item.field_name || '').replace(/_/g, ' ')}`}
          </span>
          <span className="text-[10px] text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{item.changed_by}</span>
        </div>
        {item.old_value && item.new_value && (
          <div className="flex items-center gap-2 text-[11px]">
            <code className="bg-red-50 text-red-700 px-2 py-0.5 rounded line-through">{item.old_value.slice(0, 60)}</code>
            <span className="text-gray-400">→</span>
            <code className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded">{item.new_value.slice(0, 60)}</code>
          </div>
        )}
        {item.change_reason && (
          <p className="text-[11px] text-gray-500 mt-1 italic">{item.change_reason}</p>
        )}
        <p className="text-[10px] text-gray-400 mt-1.5">
          {new Date(item.changed_at).toLocaleString('en-IN', {
            day: '2-digit', month: 'short', year: 'numeric',
            hour: '2-digit', minute: '2-digit', hour12: true
          })}
        </p>
      </div>
    </div>
  );
};

// ─── Email Modal ─────────────────────────────────────────────────────────────────
const EmailModal: React.FC<{ email: string; onClose: () => void }> = ({ email, onClose }) => {
  const [copied, setCopied] = useState(false);
  const copy = () => { navigator.clipboard.writeText(email); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg space-y-4 p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-gray-900">AI-Generated Email Draft</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-xl">✕</button>
        </div>
        <pre className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-xs text-gray-700 whitespace-pre-wrap font-mono leading-relaxed max-h-64 overflow-y-auto">
          {email}
        </pre>
        <div className="flex justify-end gap-2">
          <button onClick={copy} className="px-4 py-2 text-xs font-semibold flex items-center gap-1.5 text-brand-700 bg-brand-50 hover:bg-brand-100 border border-brand-200 rounded-lg">
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied!' : 'Copy to Clipboard'}
          </button>
          <button onClick={onClose} className="px-4 py-2 text-xs font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg">Close</button>
        </div>
      </div>
    </div>
  );
};

// ─── Main Detail Page ────────────────────────────────────────────────────────────
export const ComplaintDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusLoading, setStatusLoading] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [emailLoading, setEmailLoading] = useState(false);
  const [emailDraft, setEmailDraft] = useState('');
  const [showEmailModal, setShowEmailModal] = useState(false);

  const load = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await axios.get(`/api/v1/complaints/${id}`);
      setComplaint(res.data);
    } catch {
      dispatch(addToast({ type: 'error', message: 'Complaint not found.' }));
      navigate('/complaints');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  const handleAdvanceStatus = async (newStatus: string) => {
    if (!complaint) return;
    setStatusLoading(true);
    try {
      await axios.patch(`/api/v1/complaints/${complaint.id}/status`, { status: newStatus });
      dispatch(addToast({ type: 'success', message: `Status advanced to: ${newStatus.replace(/_/g, ' ')}` }));
      load();
    } catch {
      dispatch(addToast({ type: 'error', message: 'Failed to update status.' }));
    } finally {
      setStatusLoading(false);
    }
  };

  const handleExportPdf = async () => {
    if (!complaint) return;
    setPdfLoading(true);
    try {
      const res = await axios.post(`/api/v1/complaints/${complaint.id}/export-pdf`, {}, { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `complaint_${complaint.complaint_number}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      dispatch(addToast({ type: 'success', message: 'PDF exported successfully.' }));
    } catch {
      dispatch(addToast({ type: 'error', message: 'Failed to generate PDF.' }));
    } finally {
      setPdfLoading(false);
    }
  };

  const handleEmailSummary = async () => {
    if (!complaint) return;
    setEmailLoading(true);
    try {
      const res = await axios.post(`/api/v1/complaints/${complaint.id}/email-summary`);
      setEmailDraft(res.data.email_draft);
      setShowEmailModal(true);
    } catch {
      dispatch(addToast({ type: 'error', message: 'Failed to generate email.' }));
    } finally {
      setEmailLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-brand-600 animate-spin" />
      </div>
    );
  }

  if (!complaint) return null;

  const c = complaint;
  const sortedHistory = [...(c.history || [])].sort((a, b) =>
    new Date(a.changed_at).getTime() - new Date(b.changed_at).getTime()
  );

  return (
    <div className="flex-1 overflow-y-auto bg-surface-base">
      <div className="max-w-5xl mx-auto px-6 py-6 space-y-5">

        {/* Top Nav */}
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <button onClick={() => navigate('/complaints')}
              className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-gray-800 transition">
              <ArrowLeft className="w-4 h-4" /> Back to List
            </button>
            <span className="text-gray-300">·</span>
            <span className="text-xs text-gray-400">Complaint Detail</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={load} className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition">
              <RefreshCw className="w-4 h-4" />
            </button>
            <button onClick={handleEmailSummary} disabled={emailLoading}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-lg transition">
              {emailLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Mail className="w-3.5 h-3.5" />}
              Draft Email
            </button>
            <button onClick={handleExportPdf} disabled={pdfLoading}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-brand-700 bg-brand-50 hover:bg-brand-100 border border-brand-200 rounded-lg transition">
              {pdfLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileDown className="w-3.5 h-3.5" />}
              Export PDF
            </button>
          </div>
        </div>

        {/* Hero Card */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-6 py-5">
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <span className="font-mono text-2xl font-extrabold text-brand-600">{c.complaint_number}</span>
                {c.regulatory_flag && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-100 text-red-700 text-xs font-bold rounded-full border border-red-200">
                    <AlertOctagon className="w-3 h-3" /> Regulatory Flag
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-600">{c.product_name || 'Unknown product'} — Batch: <code className="font-mono font-bold">{c.batch_number || '—'}</code></p>
              <div className="flex items-center gap-2">
                <SeverityBadge severity={c.severity as any} size="md" />
                <StatusBadge status={c.status} />
                {c.recall_risk && c.recall_risk !== 'none' && (
                  <span className={`text-xs px-2 py-0.5 rounded-full font-semibold border
                    ${c.recall_risk === 'high' ? 'bg-red-100 text-red-700 border-red-200' :
                      c.recall_risk === 'medium' ? 'bg-amber-100 text-amber-700 border-amber-200' : 'bg-gray-100 text-gray-600 border-gray-200'}`}>
                    Recall Risk: {c.recall_risk}
                  </span>
                )}
              </div>
            </div>
            <div className="text-right text-xs text-gray-400 space-y-1">
              <p>Logged: {c.created_at ? new Date(c.created_at).toLocaleDateString() : '—'}</p>
              <p>Updated: {c.updated_at ? new Date(c.updated_at).toLocaleDateString() : '—'}</p>
              <p>Source: {c.source}</p>
            </div>
          </div>
        </div>

        {/* Status Progression */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-6 py-5">
          <h3 className="text-sm font-bold text-gray-900 mb-5">Status Workflow</h3>
          <StatusProgressBar
            currentStatus={c.status}
            onAdvance={handleAdvanceStatus}
            loading={statusLoading}
          />
        </div>

        {/* Complaint Info + Product Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SectionCard title="Product & Batch" icon={<Package className="w-4 h-4" />}>
            <div className="grid grid-cols-2 gap-4 pt-1">
              <FieldRow label="Product Name" value={c.product_name} />
              <FieldRow label="Strength/Grade" value={c.product_strength} />
              <FieldRow label="Type" value={c.product_type} />
              <FieldRow label="Dosage Form" value={c.dosage_form} />
              <FieldRow label="Batch / Lot #" value={c.batch_number} mono />
              <FieldRow label="Manufacturing Date" value={c.manufacturing_date} />
              <FieldRow label="Expiry Date" value={c.expiry_date} />
              <FieldRow label="Qty Affected" value={c.affected_quantity} />
            </div>
          </SectionCard>

          <SectionCard title="Customer & Origin" icon={<User className="w-4 h-4" />}>
            <div className="grid grid-cols-2 gap-4 pt-1">
              <FieldRow label="Customer Name" value={c.customer_name} />
              <FieldRow label="Customer Type" value={c.customer_type} />
              <FieldRow label="Source" value={c.complaint_source} />
              <FieldRow label="Reported By" value={c.reported_by} />
              <FieldRow label="Date Received" value={c.date_received} />
              <FieldRow label="Category" value={c.complaint_category?.replace(/_/g, ' ')} />
            </div>
          </SectionCard>
        </div>

        {/* Description */}
        <SectionCard title="Complaint Description" icon={<Hash className="w-4 h-4" />}>
          <p className="text-sm text-gray-700 leading-relaxed pt-1">
            {c.complaint_description || <span className="text-gray-300">No description provided.</span>}
          </p>
        </SectionCard>

        {/* AI Risk Assessment */}
        <SectionCard title="AI Risk Assessment" icon={<ShieldAlert className="w-4 h-4" />}>
          <div className="space-y-5 pt-1">
            {/* Risk Score Gauge */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-500">Risk Score</span>
                <span className={`text-xs font-bold ${(c.risk_score || 0) >= 70 ? 'text-red-600' : (c.risk_score || 0) >= 40 ? 'text-amber-600' : 'text-emerald-600'}`}>
                  {(c.risk_score || 0) >= 70 ? 'HIGH RISK' : (c.risk_score || 0) >= 40 ? 'MEDIUM RISK' : 'LOW RISK'}
                </span>
              </div>
              <RiskGauge score={c.risk_score} />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <FieldRow label="Severity" value={<SeverityBadge severity={c.severity as any} size="md" />} />
              <FieldRow label="Priority" value={c.priority} />
              <FieldRow label="Recall Risk" value={c.recall_risk?.toUpperCase()} />
              <FieldRow label="Completeness" value={`${c.completeness_score}%`} />
            </div>

            {c.assessment_summary && (
              <div className="bg-brand-50 border border-brand-100 rounded-xl p-4">
                <p className="text-xs font-bold text-brand-700 mb-1">Assessment Summary</p>
                <p className="text-sm text-brand-900 leading-relaxed">{c.assessment_summary}</p>
              </div>
            )}

            {c.root_cause_hypothesis && (
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Root Cause Hypothesis</p>
                <p className="text-sm text-gray-700">{c.root_cause_hypothesis}</p>
              </div>
            )}

            {c.recommended_action && (
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Recommended Action</p>
                <p className="text-sm text-gray-700">{c.recommended_action}</p>
              </div>
            )}

            {c.regulatory_flag && (
              <div className="flex items-start space-x-3 bg-red-50 border border-red-200 rounded-xl p-4">
                <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-red-800">Regulatory Notification Required</p>
                  <p className="text-xs text-red-700 mt-0.5">This complaint has been flagged as requiring regulatory authority notification per 21 CFR 314.81.</p>
                </div>
              </div>
            )}
          </div>
        </SectionCard>

        {/* CAPA Card */}
        {c.capa_recommended && (
          <SectionCard title="CAPA — Corrective & Preventive Action" icon={<CheckCircle2 className="w-4 h-4 text-purple-600" />}>
            <div className="pt-1 space-y-3">
              <div className="inline-flex items-center gap-2 bg-purple-100 text-purple-700 text-xs font-bold px-3 py-1.5 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" /> CAPA Recommended by AI
              </div>
              {c.capa_suggestion && (
                <div className="bg-purple-50 border border-purple-100 rounded-xl p-4">
                  <p className="text-sm text-purple-900 leading-relaxed">{c.capa_suggestion}</p>
                </div>
              )}
            </div>
          </SectionCard>
        )}

        {/* Audit Trail / Timeline */}
        <SectionCard title={`Audit Trail (${sortedHistory.length} events)`} icon={<Clock className="w-4 h-4" />} defaultOpen={true}>
          <div className="pt-2">
            {sortedHistory.length === 0 ? (
              <p className="text-xs text-gray-400 py-4">No history recorded yet.</p>
            ) : (
              <div className="space-y-0">
                {sortedHistory.map((item, i) => (
                  <TimelineEvent key={item.id} item={item} isLast={i === sortedHistory.length - 1} />
                ))}
              </div>
            )}
          </div>
        </SectionCard>
      </div>

      {showEmailModal && <EmailModal email={emailDraft} onClose={() => setShowEmailModal(false)} />}
    </div>
  );
};
