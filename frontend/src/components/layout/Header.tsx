import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import { resetComplaint } from '../../store/complaintSlice';
import { clearChat } from '../../store/chatSlice';
import { ShieldCheck, PlusCircle, CheckCircle2, FileText } from 'lucide-react';
import axios from 'axios';

export const Header: React.FC = () => {
  const dispatch = useDispatch();
  const currentComplaint = useSelector((state: RootState) => state.complaint.currentComplaint);
  const complaintId = useSelector((state: RootState) => state.complaint.complaintId);

  const handleNewSession = () => {
    if (confirm('Start a new complaint logging session? Current draft will remain saved in database.')) {
      dispatch(resetComplaint());
      dispatch(clearChat());
      localStorage.removeItem('aivoa_session_id');
    }
  };

  const handleFinalize = async () => {
    if (!complaintId) return;
    try {
      await axios.post(`/api/v1/complaints/${complaintId}/finalize`);
      alert(`Complaint ${currentComplaint?.complaint_number || ''} has been finalized and submitted to QA audit queue.`);
      window.location.reload();
    } catch (err) {
      alert('Error finalizing complaint.');
    }
  };

  return (
    <header className="h-16 bg-white border-b border-gray-200 px-6 flex items-center justify-between shadow-sm sticky top-0 z-30">
      {/* Brand & Module Title */}
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 rounded-lg bg-brand-600 flex items-center justify-center text-white font-bold text-xl shadow-md">
          A
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="font-bold text-gray-900 text-base tracking-tight">AIVOA Co-Pilot</h1>
            <span className="bg-brand-50 text-brand-600 text-xs font-semibold px-2 py-0.5 rounded-full border border-brand-100 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Pharma QMS v1.0
            </span>
          </div>
          <p className="text-xs text-gray-500 font-medium">Customer Complaint Management System (21 CFR Part 211)</p>
        </div>
      </div>

      {/* Center Complaint Context Badge */}
      {currentComplaint && (
        <div className="hidden md:flex items-center space-x-4 bg-surface-base px-4 py-1.5 rounded-lg border border-gray-200">
          <div>
            <span className="text-xs text-gray-500 font-medium block">Active Complaint</span>
            <span className="font-mono font-bold text-sm text-brand-600">
              {currentComplaint.complaint_number || 'DRAFT-NEW'}
            </span>
          </div>
          <div className="h-6 w-px bg-gray-200" />
          <div>
            <span className="text-xs text-gray-500 font-medium block">Status</span>
            <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded uppercase">
              {currentComplaint.status || 'draft'}
            </span>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex items-center space-x-3">
        {currentComplaint && currentComplaint.status === 'draft' && (
          <button
            onClick={handleFinalize}
            className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-md transition shadow-xs"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Finalize & Log</span>
          </button>
        )}
        <button
          onClick={handleNewSession}
          className="flex items-center space-x-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-md transition shadow-xs"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Complaint Session</span>
        </button>
      </div>
    </header>
  );
};
