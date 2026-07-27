import json
from typing import Dict, Any
from langchain_groq import ChatGroq
from app.config import settings
from app.agents.state import AgentState

SYSTEM_PROMPT = """You are an expert Pharmaceutical Quality Assurance AI Assistant.
The user wants to EDIT an existing customer complaint record.
Analyze the user's correction request and extract ONLY the fields being modified or added.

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
  "complaint_category": string or null,
  "complaint_description": string or null,
  "customer_name": string or null,
  "customer_type": string or null,
  "date_received": "YYYY-MM-DD" or null,
  "reported_by": string or null
}

IMPORTANT: Set field to null if it was NOT mentioned in the user's edit request.

Return ONLY valid JSON.
"""

async def edit_complaint_node(state: AgentState) -> AgentState:
    current_complaint = state.get("current_complaint") or {}
    user_msg = state.get("user_message", "")
    
    current_json_str = json.dumps(current_complaint, indent=2, default=str)
    
    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": f"Existing Record:\n{current_json_str}\n\nUser Correction Request:\n{user_msg}"}
    ]
    
    llm = ChatGroq(temperature=0.0, groq_api_key=settings.GROQ_API_KEY, model_name=settings.GROQ_MODEL_FAST)
    response = await llm.ainvoke(messages)
    content = response.content.strip()
    
    if content.startswith("```json"):
        content = content[7:]
    if content.startswith("```"):
        content = content[3:]
    if content.endswith("```"):
        content = content[:-3]
        
    try:
        delta_fields = json.loads(content.strip())
    except Exception:
        delta_fields = {}

    non_null_deltas = {k: v for k, v in delta_fields.items() if v is not None}
    
    updated_complaint = dict(current_complaint)
    updated_complaint.update(non_null_deltas)
    
    state["extracted_fields"] = updated_complaint
    state["updated_fields"] = list(non_null_deltas.keys())
    
    delta_bullets = [f"• {k.replace('_', ' ').title()}: {v}" for k, v in non_null_deltas.items()]
    bullet_text = "\n".join(delta_bullets) if delta_bullets else "No specific field changes identified."

    state["ai_response_text"] = f"Complaint Record Updated\nModified {len(non_null_deltas)} field(s) while preserving existing record data:\n\n{bullet_text}"
    return state
