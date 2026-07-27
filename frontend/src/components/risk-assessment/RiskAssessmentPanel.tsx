import React from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { SeverityBadge } from './SeverityBadge';
import { RiskScoreGauge } from './RiskScoreGauge';
import {
  ShieldAlert,
  CheckSquare,
  FileCheck2,
  Lightbulb,
  AlertTriangle,
  FileText,
  ListChecks,
  AlertCircle
} from 'lucide-react';

export const RiskAssessmentPanel: React.FC = () => {
  const currentComplaint = useSelector((state: RootState) => state.complaint.currentComplaint);
  const riskAssessment = useSelector((state: RootState) => state.complaint.riskAssessment);
  const duplicateAlerts = useSelector((state: RootState) => state.complaint.duplicateAlerts);

  const c: any = currentComplaint || {};
  const ra: any = riskAssessment || {};

  const severity = ra.severity || c.severity || null;
  const riskScore = ra.risk_score ?? c.risk_score ?? null;
  const recommendedAction = ra.recommended_action || c.recommended_action || null;
  const rootCause = ra.root_cause_hypothesis || c.root_cause_hypothesis || null;
  const capaSuggestion = ra.capa_suggestion || c.capa_suggestion || null;
  const capaRecommended = ra.capa_recommended ?? c.capa_recommended ?? false;
  const regulatoryFlag = ra.regulatory_flag ?? c.regulatory_flag ?? false;
  const recallRisk = ra.recall_risk || c.recall_risk || 'low';
  const completenessScore = ra.completeness_score ?? c.completeness_score ?? 0;
  const summaryText = ra.assessment_summary || c.complaint_description || null;

  // Calculate missing fields for Completeness Checker
  const requiredFields = [
    { name: 'Product Name', value: c.product_name },
    { name: 'Batch Number', value: c.batch_number },
    { name: 'Manufacturing Date', value: c.manufacturing_date },
    { name: 'Expiry Date', value: c.expiry_date },
    { name: 'Affected Quantity', value: c.affected_quantity },
    { name: 'Customer Name', value: c.customer_name },
    { name: 'Complaint Type', value: c.complaint_category },
    { name: 'Complaint Description', value: c.complaint_description }
  ];
  const missingFields = requiredFields.filter(f => !f.value);
  const calculatedCompleteness = Math.round(((requiredFields.length - missingFields.length) / requiredFields.length) * 100);
  const finalCompleteness = Math.max(completenessScore, calculatedCompleteness);

  return (
    <div className="p-5 space-y-5 text-xs overflow-y-auto max-h-full bg-[#F9FAFB]">
      
      {/* BONUS FEATURE 1: COMPLAINT COMPLETENESS CHECKER */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-brand-700 font-bold">
            <ListChecks className="w-4 h-4 text-brand-600" />
            <span className="uppercase tracking-wider text-[11px]">1. Complaint Completeness Checker</span>
          </div>
          <span className="font-extrabold text-brand-600 text-sm">{finalCompleteness}%</span>
        </div>

        <div className="w-full bg-gray-200 h-2.5 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-500 rounded-full ${
              finalCompleteness >= 80 ? 'bg-emerald-500' : (finalCompleteness >= 50 ? 'bg-amber-500' : 'bg-rose-500')
            }`}
            style={{ width: `${finalCompleteness}%` }}
          />
        </div>

        {missingFields.length > 0 ? (
          <div className="text-[11px] text-amber-800 bg-amber-50 p-2.5 rounded-lg border border-amber-200 space-y-1">
            <p className="font-semibold flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
              Missing {missingFields.length} regulatory field(s) for 21 CFR 211 Part 198 compliance:
            </p>
            <p className="text-amber-700 font-mono text-[10px]">
              {missingFields.map(m => m.name).join(', ')}
            </p>
          </div>
        ) : (
          <p className="text-[11px] text-emerald-700 font-semibold bg-emerald-50 p-2 rounded-lg border border-emerald-200 flex items-center gap-1.5">
            <CheckSquare className="w-3.5 h-3.5 text-emerald-600" /> Regulatory record complete and compliant for FDA inspection logging.
          </p>
        )}
      </div>

      {/* BONUS FEATURE 2: AI RISK CLASSIFICATION */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs space-y-3">
        <div className="flex items-center justify-between border-b border-gray-100 pb-2">
          <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
            2. AI Risk Classification
          </span>
          {recallRisk && (
            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
              recallRisk === 'high' ? 'bg-rose-100 text-rose-800' : 'bg-gray-100 text-gray-700'
            }`}>
              Recall Risk: {recallRisk}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="space-y-2">
            <SeverityBadge severity={severity} />
            {regulatoryFlag && (
              <div className="flex items-center space-x-1 text-rose-700 bg-rose-50 px-2 py-1 rounded border border-rose-200 text-[10px] font-bold">
                <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                <span>15-DAY MANDATORY FDA REPORTABLE</span>
              </div>
            )}
          </div>
          <RiskScoreGauge score={riskScore} />
        </div>
      </div>

      {/* BONUS FEATURE 3: DUPLICATE COMPLAINT DETECTION */}
      {duplicateAlerts.length > 0 && (
        <div className="bg-amber-50 p-4 rounded-xl border border-amber-300 shadow-xs space-y-2">
          <div className="flex items-center space-x-2 text-amber-900 font-bold">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span className="uppercase tracking-wider text-[11px]">3. Duplicate Complaint Detection</span>
          </div>
          <p className="text-amber-800 text-[11px]">
            Found <span className="font-bold">{duplicateAlerts.length} duplicate complaint(s)</span> for batch{' '}
            <span className="font-mono font-bold">{c.batch_number}</span>:
          </p>
          <ul className="space-y-1 pl-1">
            {duplicateAlerts.map((dup: any, idx: number) => (
              <li key={idx} className="font-mono text-[10px] text-amber-900 bg-white/70 px-2 py-1 rounded border border-amber-200">
                {dup.complaint_number || dup.number} — {dup.product_name || dup.product} ({dup.created_at?.slice(0, 10) || 'Recent'})
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* BONUS FEATURE 4: ROOT CAUSE RECOMMENDATION */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs space-y-2">
        <div className="flex items-center space-x-2 text-amber-600 font-bold">
          <Lightbulb className="w-4 h-4" />
          <span className="uppercase tracking-wider text-[11px]">4. Root Cause Recommendation</span>
        </div>
        <p className="text-gray-800 leading-relaxed font-medium bg-amber-50/40 p-3 rounded-lg border border-amber-100">
          {rootCause || 'Awaiting complaint details to generate suspected manufacturing/transit root cause hypotheses.'}
        </p>
      </div>

      {/* BONUS FEATURE 5: CAPA RECOMMENDATION */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs space-y-2">
        <div className="flex items-center space-x-2 text-emerald-700 font-bold">
          <CheckSquare className="w-4 h-4 text-emerald-600" />
          <span className="uppercase tracking-wider text-[11px]">5. CAPA Recommendation</span>
        </div>
        <p className="text-gray-800 leading-relaxed font-medium bg-emerald-50/40 p-3 rounded-lg border border-emerald-100">
          {capaSuggestion || (capaRecommended ? 'Initiate immediate CAPA workflow per SOP-QA-012.' : 'Standard QA investigation recommended before CAPA initiation.')}
        </p>
      </div>

      {/* BONUS FEATURE 6: COMPLAINT SUMMARY */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs space-y-2">
        <div className="flex items-center space-x-2 text-brand-600 font-bold">
          <FileText className="w-4 h-4" />
          <span className="uppercase tracking-wider text-[11px]">6. Executive Complaint Summary</span>
        </div>
        <p className="text-gray-700 leading-relaxed italic bg-gray-50 p-3 rounded-lg border border-gray-200">
          "{summaryText || 'Provide a complaint prompt or document to generate executive QA summary.'}"
        </p>
      </div>
    </div>
  );
};
