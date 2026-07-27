export type ProductType = 'API' | 'FDF';
export type ComplaintCategory = 'physical_defect' | 'potency' | 'labeling' | 'contamination' | 'packaging' | 'other';
export type CustomerType = 'pharmacy' | 'hospital' | 'distributor' | 'direct_patient';
export type SeverityLevel = 'critical' | 'major' | 'minor';
export type RecallRisk = 'high' | 'medium' | 'low' | 'none';
export type ComplaintStatus = 'draft' | 'logged' | 'under_investigation' | 'closed';

export interface Complaint {
  id: string;
  complaint_number: string;

  // Product Identification
  product_name: string | null;
  product_strength: string | null;
  product_type: ProductType | null;
  dosage_form: string | null;

  // Batch Traceability
  batch_number: string | null;
  manufacturing_date: string | null;
  expiry_date: string | null;
  affected_quantity: string | null;

  // Complaint Details
  complaint_source: string | null;
  complaint_category: ComplaintCategory | null;
  complaint_description: string | null;
  customer_name: string | null;
  customer_type: CustomerType | null;
  date_received: string | null;
  reported_by: string | null;

  // AI Risk Assessment
  severity: SeverityLevel | null;
  priority: string | null;
  risk_score: number | null;
  recommended_action: string | null;
  root_cause_hypothesis: string | null;
  regulatory_flag: boolean;
  capa_recommended: boolean;
  capa_suggestion: string | null;
  recall_risk: RecallRisk | null;
  completeness_score: number;
  assessment_summary: string | null;

  // Metadata
  status: ComplaintStatus;
  source: 'chat' | 'document' | 'manual';
  source_document_id?: string | null;
  session_id?: string | null;
  created_at: string;
  updated_at: string;
}

export interface RiskAssessment {
  severity: SeverityLevel | null;
  risk_score: number | null;
  recommended_action: string | null;
  root_cause_hypothesis: string | null;
  regulatory_flag: boolean;
  capa_recommended: boolean;
  capa_suggestion: string | null;
  recall_risk: RecallRisk | null;
  completeness_score: number;
  assessment_summary: string | null;
}

export interface ComplaintHistoryItem {
  id: string;
  complaint_id: string;
  changed_by: string;
  change_type: string;
  field_name: string | null;
  old_value: string | null;
  new_value: string | null;
  change_reason: string | null;
  changed_at: string;
}
