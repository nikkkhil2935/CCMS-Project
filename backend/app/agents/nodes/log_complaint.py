import json
from typing import Dict, Any
from app.agents.state import AgentState
from app.tools.groq_client import groq_service

SYSTEM_PROMPT = """You are an expert Pharmaceutical Quality Assurance AI Assistant specializing in 21 CFR Part 211 customer complaint intake.
Analyze the user's natural language complaint description (which may be brief or a comprehensive in-depth prompt) and extract all structured JSON fields in a single pass.

JSON Output Schema format:
{
  "product_name": string or null,
  "product_strength": string or null,
  "product_type": "API" or "FDF" or null,
  "dosage_form": string or null,
  "batch_number": string or null,
  "manufacturing_date": "YYYY-MM-DD" or null,
  "expiry_date": "YYYY-MM-DD" or null,
  "affected_quantity": string or null,
  "complaint_source": "PDF Document" or "Email" or "Customer Call" or "Chat Assistant" or null,
  "complaint_category": "physical_defect" or "contamination" or "packaging_issue" or "potency_issue" or "adverse_event" or "labeling_error" or "other",
  "complaint_description": string or null,
  "customer_name": string or null,
  "customer_type": "pharmacy" or "hospital" or "distributor" or "patient" or "internal_qa" or null,
  "date_received": "YYYY-MM-DD" or null,
  "reported_by": string or null
}

Return ONLY valid JSON.
"""

async def log_complaint_node(state: AgentState) -> AgentState:
    user_msg = state.get("user_message", "")
    
    extracted = await groq_service.generate_json(
        system_prompt=SYSTEM_PROMPT,
        user_prompt=user_msg,
        model=groq_service.smart_model
    )

    non_null_fields = {k: v for k, v in extracted.items() if v is not None}
    
    state["extracted_fields"] = extracted
    state["updated_fields"] = list(non_null_fields.keys())
    
    summary_bullets = []
    if extracted.get("product_name"):
        summary_bullets.append(f"• **Product**: {extracted['product_name']} ({extracted.get('product_strength', 'N/A')})")
    if extracted.get("product_type"):
        summary_bullets.append(f"• **Type**: {extracted['product_type']}")
    if extracted.get("dosage_form"):
        summary_bullets.append(f"• **Dosage Form**: {extracted['dosage_form']}")
    if extracted.get("batch_number"):
        summary_bullets.append(f"• **Batch / Lot**: `{extracted['batch_number']}`")
    if extracted.get("customer_name"):
        summary_bullets.append(f"• **Customer**: {extracted['customer_name']}")
    if extracted.get("complaint_category"):
        summary_bullets.append(f"• **Category**: {extracted['complaint_category'].replace('_', ' ').title()}")
    if extracted.get("affected_quantity"):
        summary_bullets.append(f"• **Affected Quantity**: {extracted['affected_quantity']}")
    if extracted.get("reported_by"):
        summary_bullets.append(f"• **Reported By**: {extracted['reported_by']}")
    if extracted.get("complaint_description"):
        summary_bullets.append(f"• **Description**: {extracted['complaint_description']}")

    bullet_text = "\n".join(summary_bullets) if summary_bullets else f"Extracted {len(non_null_fields)} fields into complaint form."

    state["ai_response_text"] = f"### 📋 Complaint Registered Successfully\n\nI extracted **{len(non_null_fields)} field(s)** in a single pass into the complaint record:\n\n{bullet_text}\n\nAll details have automatically populated into the intake form on the left. You can add more details or ask for risk analysis."
    return state

