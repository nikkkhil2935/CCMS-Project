import uuid
from datetime import datetime, date
from sqlalchemy import Column, String, Text, Integer, Boolean, Date, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from app.database import Base

def generate_uuid():
    return str(uuid.uuid4())

class Complaint(Base):
    __tablename__ = "complaints"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    complaint_number = Column(String(50), unique=True, nullable=False)

    # Product Identification
    product_name = Column(String(255), nullable=True)
    product_strength = Column(String(100), nullable=True)
    product_type = Column(String(50), nullable=True)  # API | FDF
    dosage_form = Column(String(100), nullable=True)

    # Batch Traceability
    batch_number = Column(String(100), nullable=True)
    manufacturing_date = Column(String(50), nullable=True)
    expiry_date = Column(String(50), nullable=True)
    affected_quantity = Column(String(150), nullable=True)

    # Complaint Details
    complaint_source = Column(String(100), nullable=True)  # e.g. Email / PDF Document / Direct Call
    complaint_category = Column(String(50), nullable=True)
    complaint_description = Column(Text, nullable=True)
    customer_name = Column(String(255), nullable=True)
    customer_type = Column(String(100), nullable=True)
    date_received = Column(String(50), default=lambda: date.today().isoformat())
    reported_by = Column(String(255), nullable=True)

    # AI Risk Assessment Fields
    severity = Column(String(20), nullable=True)  # critical | major | minor
    priority = Column(String(20), nullable=True)  # High | Medium | Low
    risk_score = Column(Integer, nullable=True)   # 1-100
    recommended_action = Column(Text, nullable=True)
    root_cause_hypothesis = Column(Text, nullable=True)
    regulatory_flag = Column(Boolean, default=False)
    capa_recommended = Column(Boolean, default=False)
    capa_suggestion = Column(Text, nullable=True)
    recall_risk = Column(String(20), nullable=True)  # high | medium | low | none
    completeness_score = Column(Integer, default=0)
    assessment_summary = Column(Text, nullable=True)

    # Metadata
    status = Column(String(30), default="draft")  # draft | logged | under_investigation | closed
    source = Column(String(20), default="chat")  # chat | document | manual
    source_document_id = Column(String(36), ForeignKey("documents.id"), nullable=True)
    session_id = Column(String(36), ForeignKey("chat_sessions.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    history = relationship("ComplaintHistory", back_populates="complaint", cascade="all, delete-orphan")


class ComplaintHistory(Base):
    __tablename__ = "complaint_history"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    complaint_id = Column(String(36), ForeignKey("complaints.id", ondelete="CASCADE"), nullable=False)
    changed_by = Column(String(50), default="ai_agent")
    change_type = Column(String(30), nullable=True)  # created | field_updated | status_changed
    field_name = Column(String(100), nullable=True)
    old_value = Column(Text, nullable=True)
    new_value = Column(Text, nullable=True)
    change_reason = Column(Text, nullable=True)
    changed_at = Column(DateTime, default=datetime.utcnow)

    complaint = relationship("Complaint", back_populates="history")


class ChatSession(Base):
    __tablename__ = "chat_sessions"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    complaint_id = Column(String(36), ForeignKey("complaints.id"), nullable=True)
    messages = Column(JSON, default=list)  # list of {role, content, timestamp, tool_used}
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class Document(Base):
    __tablename__ = "documents"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    filename = Column(String(255), nullable=False)
    file_type = Column(String(20), nullable=True)  # pdf | email | image
    file_path = Column(String(500), nullable=True)
    extracted_text = Column(Text, nullable=True)
    parsed_fields = Column(JSON, nullable=True)
    uploaded_at = Column(DateTime, default=datetime.utcnow)
