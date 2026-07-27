from typing import TypedDict, Optional, List, Dict, Any

class AgentState(TypedDict):
    # Conversation
    messages: List[Dict[str, Any]]
    session_id: str
    user_message: str
    
    # Context flags
    complaint_id: Optional[str]
    current_complaint: Optional[Dict[str, Any]]
    has_file: bool
    document_text: Optional[str]
    document_filename: Optional[str]

    # Intent & Routing
    intent: Optional[str]  # "log_new" | "edit_existing" | "document_upload" | "query" | "finalize"
    tool_selected: Optional[str]
    
    # Outputs
    extracted_fields: Optional[Dict[str, Any]]
    updated_fields: Optional[List[str]]
    risk_assessment: Optional[Dict[str, Any]]
    ai_response_text: Optional[str]
    next_action: str
