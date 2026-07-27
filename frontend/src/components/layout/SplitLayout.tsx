import React from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { ComplaintForm } from '../complaint-form/ComplaintForm';
import { CopilotPanel } from '../copilot/CopilotPanel';
import { ShieldCheck } from 'lucide-react';

export const SplitLayout: React.FC = () => {
  const currentComplaint = useSelector((state: RootState) => state.complaint.currentComplaint);

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Slim top bar for complaint context */}
      <div className="h-12 bg-white border-b border-gray-200 px-5 flex items-center justify-between shadow-sm shrink-0">
        <div className="flex items-center space-x-2">
          <ShieldCheck className="w-4 h-4 text-brand-600" />
          <span className="text-xs font-bold text-gray-700">Log Customer Complaint</span>
          <span className="text-[10px] text-gray-400">— API & FDF Quality Assurance Module</span>
        </div>
        {currentComplaint && (
          <div className="flex items-center space-x-3 bg-gray-50 px-3 py-1 rounded-lg border border-gray-200">
            <span className="text-[10px] text-gray-400 font-medium">Active Complaint:</span>
            <span className="font-mono font-bold text-xs text-brand-600">
              {currentComplaint.complaint_number || 'DRAFT-NEW'}
            </span>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase
              ${currentComplaint.status === 'draft' ? 'bg-amber-100 text-amber-700' :
                currentComplaint.status === 'logged' ? 'bg-blue-100 text-blue-700' : 'bg-emerald-100 text-emerald-700'}`}>
              {currentComplaint.status || 'draft'}
            </span>
          </div>
        )}
      </div>

      {/* Main split content */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        <ComplaintForm />
        <CopilotPanel />
      </div>
    </div>
  );
};
