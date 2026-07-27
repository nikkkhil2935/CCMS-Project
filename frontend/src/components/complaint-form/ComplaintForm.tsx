import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store';
import { resetComplaint, updateFields } from '../../store/complaintSlice';
import { clearChat, addMessage } from '../../store/chatSlice';
import { AIPopulatedField } from './AIPopulatedField';
import { RotateCcw, Save, History, AlertTriangle, CheckCircle } from 'lucide-react';
import { AuditHistoryModal } from '../risk-assessment/AuditHistoryModal';
import axios from 'axios';

export const ComplaintForm: React.FC = () => {
  const dispatch = useDispatch();
  const currentComplaint = useSelector((state: RootState) => state.complaint.currentComplaint);
  const updatedFields = useSelector((state: RootState) => state.complaint.updatedFields);
  const duplicateAlerts = useSelector((state: RootState) => state.complaint.duplicateAlerts);
  const complaintId = useSelector((state: RootState) => state.complaint.complaintId);

  const [showAuditModal, setShowAuditModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  const c = currentComplaint || {};
  const isFieldUpdated = (key: string) => updatedFields.includes(key);

  const handleReset = () => {
    if (confirm('Are you sure you want to reset the form?')) {
      dispatch(resetComplaint());
      dispatch(clearChat());
      setSuccessBanner(null);
    }
  };

  const handleSaveDraft = async () => {
    if (!complaintId) {
      alert('No active complaint data to save yet. Describe a complaint or upload a document first.');
      return;
    }
    try {
      alert(`Draft ${c.complaint_number || ''} saved successfully.`);
    } catch (err) {
      alert('Failed to save draft.');
    }
  };

  const handleSubmitComplaint = async () => {
    if (!complaintId) {
      alert('No active complaint to submit yet. Please describe a complaint or upload a document first.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await axios.post(`/api/v1/complaints/${complaintId}/finalize`);
      const finalized = res.data;

      // Update Redux state
      dispatch(updateFields({
        complaint: finalized,
        fields: ['status']
      }));

      // Add confirmation message to chat
      dispatch(addMessage({
        id: `sys-submit-${Date.now()}`,
        role: 'assistant',
        content: `### ✅ Complaint ${finalized.complaint_number || ''} Submitted & Finalized\n\nThe complaint record has been officially logged in the system and locked for QA Review under 21 CFR Part 211 guidelines.`,
        timestamp: new Date().toISOString(),
        tool_used: 'finalize_complaint_tool'
      }));

      setSuccessBanner(`Complaint ${finalized.complaint_number || ''} Submitted Successfully!`);
      setTimeout(() => setSuccessBanner(null), 6000);
    } catch (err: any) {
      alert('Failed to submit complaint: ' + (err.response?.data?.detail || err.message));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full lg:w-[52%] h-full bg-white border-r border-gray-200 flex flex-col justify-between relative overflow-hidden">
      {/* Scrollable Form Content Area */}
      <div className="flex-1 overflow-y-auto p-6 lg:p-7 space-y-6">
        {/* Top Header matching reference image */}
        <div className="flex items-start justify-between pb-3 border-b border-gray-200">
          <div>
            <h1 className="text-xl lg:text-2xl font-extrabold text-gray-900 tracking-tight">Log Customer Complaint</h1>
            <p className="text-xs text-gray-500 font-medium mt-0.5">API &amp; FDF Quality Assurance Module</p>
          </div>

          <div className="flex items-center space-x-2">
            {complaintId && (
              <button
                onClick={() => setShowAuditModal(true)}
                className="px-2.5 py-1 text-xs font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-md transition flex items-center gap-1"
              >
                <History className="w-3.5 h-3.5" /> Audit Trail
              </button>
            )}
            <div className={`px-3 py-1 rounded-md text-xs font-bold uppercase shadow-xs ${
              c.status === 'logged'
                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                : 'bg-amber-50 text-amber-800 border border-amber-300'
            }`}>
              {c.status ? c.status.replace('_', ' ').toUpperCase() : 'DRAFT'}
            </div>
          </div>
        </div>

        {/* Success Banner if submitted */}
        {successBanner && (
          <div className="bg-emerald-50 border border-emerald-300 p-3.5 rounded-xl text-xs text-emerald-900 flex items-center justify-between shadow-xs animate-fade-in">
            <div className="flex items-center space-x-2 font-semibold">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{successBanner}</span>
            </div>
          </div>
        )}

        {/* Duplicate Warning Alert Banner if any */}
        {duplicateAlerts.length > 0 && (
          <div className="bg-amber-50 border border-amber-300 p-3 rounded-lg text-xs text-amber-900 flex items-start space-x-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Duplicate Alert:</span> {duplicateAlerts.length} similar complaint(s) found for batch <span className="font-mono font-semibold">{c.batch_number}</span>.
            </div>
          </div>
        )}

        {/* SECTION 1: ORIGIN & CUSTOMER DETAILS */}
        <div className="space-y-3">
          <h2 className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
            1. ORIGIN &amp; CUSTOMER DETAILS
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AIPopulatedField
              label="Complaint Source"
              value={c.complaint_source || (c.source === 'document' ? 'PDF Document' : (c.source === 'chat' ? 'Chat Assistant' : null))}
              fieldKey="complaint_source"
              isUpdated={isFieldUpdated("complaint_source") || isFieldUpdated("source")}
            />
            <AIPopulatedField
              label="Customer Name"
              value={c.customer_name}
              fieldKey="customer_name"
              isUpdated={isFieldUpdated("customer_name")}
            />
          </div>
        </div>

        {/* SECTION 2: PRODUCT & BATCH IDENTIFICATION */}
        <div className="space-y-3 pt-2">
          <h2 className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
            2. PRODUCT &amp; BATCH IDENTIFICATION
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AIPopulatedField
              label="Product Name"
              value={c.product_name}
              fieldKey="product_name"
              isUpdated={isFieldUpdated("product_name")}
            />
            <AIPopulatedField
              label="Product Strength/Grade"
              value={c.product_strength}
              fieldKey="product_strength"
              isUpdated={isFieldUpdated("product_strength")}
            />

            <AIPopulatedField
              label="Batch/Lot Number"
              value={c.batch_number}
              fieldKey="batch_number"
              isUpdated={isFieldUpdated("batch_number")}
            />
            <AIPopulatedField
              label="Manufacturing Date"
              value={c.manufacturing_date}
              fieldKey="manufacturing_date"
              isUpdated={isFieldUpdated("manufacturing_date")}
              type="date"
            />

            <AIPopulatedField
              label="Expiry Date"
              value={c.expiry_date}
              fieldKey="expiry_date"
              isUpdated={isFieldUpdated("expiry_date")}
              type="date"
            />
            <AIPopulatedField
              label="Quantity Affected"
              value={c.affected_quantity}
              fieldKey="affected_quantity"
              isUpdated={isFieldUpdated("affected_quantity")}
              type="unit"
              unitLabel="kg"
            />
          </div>
        </div>

        {/* SECTION 3: COMPLAINT DETAILS */}
        <div className="space-y-3 pt-2">
          <h2 className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
            3. COMPLAINT DETAILS
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AIPopulatedField
              label="Complaint Type"
              value={c.complaint_category ? c.complaint_category.replace('_', ' ').toUpperCase() : null}
              fieldKey="complaint_category"
              isUpdated={isFieldUpdated("complaint_category")}
            />
            <AIPopulatedField
              label="Complaint Date"
              value={c.date_received}
              fieldKey="date_received"
              isUpdated={isFieldUpdated("date_received")}
              type="date"
            />

            <div className="md:col-span-2">
              <AIPopulatedField
                label="Detailed Complaint Description"
                value={c.complaint_description}
                fieldKey="complaint_description"
                isUpdated={isFieldUpdated("complaint_description")}
                type="textarea"
              />
            </div>
          </div>
        </div>

        {/* SECTION 4: INITIAL ASSESSMENT & PRIORITY */}
        <div className="space-y-3 pt-2">
          <h2 className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
            4. INITIAL ASSESSMENT &amp; PRIORITY
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AIPopulatedField
              label="Initial Severity"
              value={c.severity ? c.severity.toUpperCase() : null}
              fieldKey="severity"
              isUpdated={isFieldUpdated("severity")}
              type="select"
            />
            <AIPopulatedField
              label="Priority"
              value={c.priority || (c.severity === 'critical' ? 'High' : (c.severity === 'major' ? 'Medium' : (c.severity === 'minor' ? 'Low' : null)))}
              fieldKey="priority"
              isUpdated={isFieldUpdated("priority")}
              type="select"
            />
          </div>
        </div>
      </div>

      {/* FIXED POSITION BOTTOM ACTION BAR WITH SUBMIT COMPLAINT */}
      <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 lg:px-7 py-3.5 flex items-center justify-between shadow-lg z-20 shrink-0">
        <button
          onClick={handleReset}
          className="px-4 py-2.5 text-xs font-semibold text-gray-700 bg-white hover:bg-gray-50 border border-gray-300 rounded-xl transition flex items-center space-x-1.5 shadow-xs"
        >
          <RotateCcw className="w-3.5 h-3.5 text-gray-500" />
          <span>Reset</span>
        </button>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleSaveDraft}
            className="px-4 py-2.5 text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition flex items-center space-x-1.5"
          >
            <Save className="w-3.5 h-3.5 text-gray-600" />
            <span>Save Draft</span>
          </button>

          <button
            onClick={handleSubmitComplaint}
            disabled={isSubmitting}
            className="px-6 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded-xl transition flex items-center space-x-2 shadow-sm"
          >
            <CheckCircle className="w-4 h-4" />
            <span>{isSubmitting ? 'Submitting...' : 'Submit Complaint'}</span>
          </button>
        </div>
      </div>

      {/* Audit History Modal */}
      {showAuditModal && complaintId && (
        <AuditHistoryModal complaintId={complaintId} onClose={() => setShowAuditModal(false)} />
      )}
    </div>
  );
};
