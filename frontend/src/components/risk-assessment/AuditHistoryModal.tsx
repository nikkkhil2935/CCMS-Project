import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { ComplaintHistoryItem } from '../../types/complaint';
import { X, History, User, Clock, Tag } from 'lucide-react';

interface AuditHistoryModalProps {
  complaintId: string;
  onClose: () => void;
}

export const AuditHistoryModal: React.FC<AuditHistoryModalProps> = ({ complaintId, onClose }) => {
  const [history, setHistory] = useState<ComplaintHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await axios.get(`/api/v1/complaints/${complaintId}/history`);
        setHistory(res.data);
      } catch (err) {
        console.error('Failed to load history:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [complaintId]);

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xl max-w-2xl w-full overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-surface-base">
          <div className="flex items-center space-x-2">
            <History className="w-5 h-5 text-brand-600" />
            <h2 className="text-sm font-bold text-gray-900">Regulatory Audit Trail (21 CFR Part 11)</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          {loading ? (
            <div className="text-center py-8 text-xs text-gray-500">Loading audit history logs...</div>
          ) : history.length === 0 ? (
            <div className="text-center py-8 text-xs text-gray-400">No field changes logged yet.</div>
          ) : (
            <div className="relative border-l-2 border-brand-200 ml-3 space-y-6">
              {history.map((item) => (
                <div key={item.id} className="relative pl-6 text-xs">
                  <div className="absolute -left-[9px] top-0.5 w-4 h-4 rounded-full bg-brand-600 border-2 border-white" />
                  
                  <div className="bg-gray-50 p-3.5 rounded-xl border border-gray-200 space-y-1.5 shadow-xs">
                    <div className="flex items-center justify-between text-[11px] text-gray-500">
                      <span className="font-semibold text-gray-800 flex items-center gap-1">
                        <User className="w-3 h-3 text-brand-600" /> {item.changed_by}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-gray-400" /> {new Date(item.changed_at).toLocaleString()}
                      </span>
                    </div>

                    <div className="font-medium text-gray-900">
                      {item.change_type === 'created' ? (
                        <span className="text-emerald-700 font-bold">Complaint Record Initialized</span>
                      ) : (
                        <span>
                          Updated Field: <span className="font-mono text-brand-700 bg-brand-50 px-1.5 py-0.5 rounded">{item.field_name}</span>
                        </span>
                      )}
                    </div>

                    {item.old_value || item.new_value ? (
                      <div className="text-[11px] grid grid-cols-2 gap-2 bg-white p-2 rounded border border-gray-200 font-mono">
                        <div>
                          <span className="text-gray-400 block text-[10px] uppercase">Old Value:</span>
                          <span className="text-rose-700 line-through truncate block">{item.old_value || '—'}</span>
                        </div>
                        <div>
                          <span className="text-gray-400 block text-[10px] uppercase">New Value:</span>
                          <span className="text-emerald-700 font-semibold truncate block">{item.new_value || '—'}</span>
                        </div>
                      </div>
                    ) : null}

                    {item.change_reason && (
                      <p className="text-[11px] text-gray-500 italic">Reason: {item.change_reason}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
