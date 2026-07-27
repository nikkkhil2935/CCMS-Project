import React from 'react';
import { Cpu, Search, FileText, AlertOctagon, Edit3 } from 'lucide-react';

interface ToolIndicatorProps {
  toolName: string | null;
}

export const ToolIndicator: React.FC<ToolIndicatorProps> = ({ toolName }) => {
  if (!toolName) return null;

  const getToolLabel = (t: string) => {
    switch (t) {
      case 'intent_classifier_node': return { label: 'Classifying User Intent', icon: Search };
      case 'log_complaint_tool': return { label: 'Extracting Complaint Fields (Groq Gemma2)', icon: Cpu };
      case 'edit_complaint_tool': return { label: 'Applying Selective Field Edit', icon: Edit3 };
      case 'document_extraction_tool': return { label: 'Parsing PDF/Email Text (Groq Llama 3.3)', icon: FileText };
      case 'risk_assessor_node': return { label: 'Evaluating Risk & Completeness (Pharma QMS)', icon: AlertOctagon };
      default: return { label: 'Processing Request', icon: Cpu };
    }
  };

  const info = getToolLabel(toolName);
  const Icon = info.icon;

  return (
    <div className="flex items-center space-x-2 bg-brand-50 border border-brand-200 text-brand-700 px-3 py-1.5 rounded-lg text-xs font-semibold animate-pulse shadow-xs">
      <Icon className="w-3.5 h-3.5 animate-spin" />
      <span>{info.label}</span>
    </div>
  );
};
