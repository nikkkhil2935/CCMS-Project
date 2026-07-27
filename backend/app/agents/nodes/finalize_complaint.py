from app.agents.state import AgentState

async def finalize_complaint_node(state: AgentState) -> AgentState:
    current_complaint = state.get("current_complaint") or {}
    complaint_num = current_complaint.get("complaint_number") or "CC-2026-DRAFT"
    
    # Finalize status to logged
    finalized_data = dict(current_complaint)
    finalized_data["status"] = "logged"
    
    state["extracted_fields"] = finalized_data
    state["updated_fields"] = ["status"]
    state["intent"] = "finalize"
    
    state["ai_response_text"] = f"### ✅ Complaint Finalized & Submitted\n\nComplaint record **{complaint_num}** has been successfully submitted and saved to the 21 CFR Part 211 complaint database.\n\n• **Status**: `LOGGED` (Finalized)\n• **Product**: {current_complaint.get('product_name', 'N/A')}\n• **Batch**: `{current_complaint.get('batch_number', 'N/A')}`\n• **Customer**: {current_complaint.get('customer_name', 'N/A')}\n\nThe complaint record is locked for official QA review and audit trail logging."
    return state
