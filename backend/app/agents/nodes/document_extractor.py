import json
from langchain_groq import ChatGroq
from app.config import settings
from app.agents.state import AgentState

SYSTEM_PROMPT = """You are a senior Pharmaceutical Quality Assurance auditor analyzing a customer complaint document (PDF / Email / Certificate of Analysis).
Extract all 21 CFR Part 211 complaint details from the document text.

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
  "complaint_source": "PDF Document" or "Email" or null,
  "complaint_category": "physical_defect" or "contamination" or "packaging_issue" or "potency_issue" or "adverse_event" or "labeling_error" or "other",
  "complaint_description": string or null,
  "customer_name": string or null,
  "customer_type": "pharmacy" or "hospital" or "distributor" or "patient" or "internal_qa" or null,
  "date_received": "YYYY-MM-DD" or null,
  "reported_by": string or null
}

Return ONLY valid JSON.
"""

async def document_extractor_node(state: AgentState) -> AgentState:
    doc_text = state.get("document_text", "")
    filename = state.get("document_filename", "uploaded_document")
    
    llm = ChatGroq(temperature=0.0, groq_api_key=settings.GROQ_API_KEY, model_name=settings.GROQ_MODEL_SMART)
    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": f"Document Filename: {filename}\n\nDocument Text:\n{doc_text}"}
    ]
    
    response = await llm.ainvoke(messages)
    content = response.content.strip()
    
    if content.startswith("```json"):
        content = content[7:]
    if content.startswith("```"):
        content = content[3:]
    if content.endswith("```"):
        content = content[:-3]
        
    try:
        extracted = json.loads(content.strip())
    except Exception:
        extracted = {}

    non_null_fields = {k: v for k, v in extracted.items() if v is not None}
    
    state["extracted_fields"] = extracted
    state["updated_fields"] = list(non_null_fields.keys())
    
    summary_bullets = []
    if extracted.get("product_name"):
        summary_bullets.append(f"• Product: {extracted['product_name']} ({extracted.get('product_strength', 'N/A')})")
    if extracted.get("batch_number"):
        summary_bullets.append(f"• Batch / Lot: {extracted['batch_number']}")
    if extracted.get("customer_name"):
        summary_bullets.append(f"• Customer: {extracted['customer_name']}")
    if extracted.get("complaint_category"):
        summary_bullets.append(f"• Category: {extracted['complaint_category'].replace('_', ' ').title()}")
    if extracted.get("affected_quantity"):
        summary_bullets.append(f"• Quantity: {extracted['affected_quantity']}")

    bullet_text = "\n".join(summary_bullets) if summary_bullets else f"Extracted {len(non_null_fields)} fields from document."

    state["ai_response_text"] = f"Document Extracted: {filename}\nExtracted {len(non_null_fields)} fields into the complaint form:\n\n{bullet_text}\n\nAll details populated into form."
    return state
