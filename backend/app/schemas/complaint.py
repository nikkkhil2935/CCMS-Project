from pydantic import BaseModel
from typing import Optional, List, Any
from datetime import datetime

class ComplaintBase(BaseModel):
    product_name: Optional[str] = None
    product_strength: Optional[str] = None
    product_type: Optional[str] = None
    dosage_form: Optional[str] = None
    batch_number: Optional[str] = None
    manufacturing_date: Optional[str] = None
    expiry_date: Optional[str] = None
    affected_quantity: Optional[str] = None
    complaint_source: Optional[str] = None
    complaint_category: Optional[str] = None
    complaint_description: Optional[str] = None
    customer_name: Optional[str] = None
    customer_type: Optional[str] = None
    date_received: Optional[str] = None
    reported_by: Optional[str] = None
    priority: Optional[str] = None

class RiskAssessmentSchema(BaseModel):
    severity: Optional[str] = None
    risk_score: Optional[int] = None
    recommended_action: Optional[str] = None
    root_cause_hypothesis: Optional[str] = None
    regulatory_flag: bool = False
    capa_recommended: bool = False
    capa_suggestion: Optional[str] = None
    recall_risk: Optional[str] = None
    completeness_score: int = 0
    assessment_summary: Optional[str] = None

class ComplaintCreate(ComplaintBase):
    pass

class ComplaintUpdate(ComplaintBase):
    severity: Optional[str] = None
    risk_score: Optional[int] = None
    recommended_action: Optional[str] = None
    root_cause_hypothesis: Optional[str] = None
    regulatory_flag: Optional[bool] = None
    capa_recommended: Optional[bool] = None
    capa_suggestion: Optional[str] = None
    recall_risk: Optional[str] = None
    completeness_score: Optional[int] = None
    status: Optional[str] = None

class ComplaintHistorySchema(BaseModel):
    id: str
    complaint_id: str
    changed_by: str
    change_type: Optional[str] = None
    field_name: Optional[str] = None
    old_value: Optional[str] = None
    new_value: Optional[str] = None
    change_reason: Optional[str] = None
    changed_at: datetime

    class Config:
        from_attributes = True

class ComplaintResponse(ComplaintBase, RiskAssessmentSchema):
    id: str
    complaint_number: str
    status: str
    source: str
    source_document_id: Optional[str] = None
    session_id: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    history: List[ComplaintHistorySchema] = []

    class Config:
        from_attributes = True
