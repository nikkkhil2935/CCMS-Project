import json
from app.agents.state import AgentState
from app.tools.groq_client import groq_service

RISK_ASSESSMENT_SYSTEM_PROMPT = """You are a senior pharmaceutical Quality Assurance manager and risk assessment specialist compliant with FDA 21 CFR Part 211 and EU GMP Chapter 8.

Given the complaint details below, generate an AI Risk Assessment.

Return ONLY valid JSON with this exact schema:
{
  "severity": "critical" | "major" | "minor",
  "risk_score": integer (1-100),
  "recommended_action": string,
  "root_cause_hypothesis": string,
  "regulatory_flag": boolean,
  "capa_recommended": boolean,
  "capa_suggestion": string | null,
  "recall_risk": "high" | "medium" | "low" | "none",
  "completeness_score": integer (0-100),
  "assessment_summary": string
}

Guide:
- SEVERITY:
  - CRITICAL: Sterility failure, wrong product/labeling, severe contamination, patient harm.
  - MAJOR: Physical defect (discoloration, particles, clumping), potency issues, seal failure affecting quality.
  - MINOR: Cosmetic packaging damage, label aesthetic issues.
- REGULATORY_FLAG: true if recall may be needed, critical defect reported, or regulatory reportable (21 CFR 211.198).
- CAPA_RECOMMENDED: true if severity is Major or Critical.
"""

def calculate_completeness(complaint: dict) -> int:
    required_fields = [
        "product_name", "product_strength", "batch_number",
        "manufacturing_date", "expiry_date", "complaint_category",
        "complaint_description", "customer_name", "date_received", "affected_quantity"
    ]
    present_count = sum(1 for field in required_fields if complaint.get(field))
    return int((present_count / len(required_fields)) * 100)

async def risk_assessor_node(state: AgentState) -> AgentState:
    complaint_data = state.get("extracted_fields") or state.get("current_complaint") or {}
    
    # Pre-calculate deterministic completeness score
    calc_completeness = calculate_completeness(complaint_data)

    complaint_json_str = json.dumps(complaint_data, indent=2, default=str)
    user_prompt = f"Complaint JSON Record:\n{complaint_json_str}\n\nPlease evaluate risk and return structured risk JSON."
    
    assessment = await groq_service.generate_json(
        system_prompt=RISK_ASSESSMENT_SYSTEM_PROMPT,
        user_prompt=user_prompt,
        model=groq_service.smart_model
    )
    
    # Ensure mandatory fallbacks if JSON key missing
    assessment["completeness_score"] = calc_completeness
    if "severity" not in assessment or not assessment["severity"]:
        assessment["severity"] = "major" if complaint_data.get("complaint_category") == "contamination" else "minor"
    if "risk_score" not in assessment or not assessment["risk_score"]:
        assessment["risk_score"] = 75 if assessment["severity"] == "critical" else (50 if assessment["severity"] == "major" else 25)
        
    state["risk_assessment"] = assessment
    return state
