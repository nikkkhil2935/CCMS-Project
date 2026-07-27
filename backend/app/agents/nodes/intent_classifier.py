import re
from app.agents.state import AgentState
from app.tools.groq_client import groq_service

INTENT_SYSTEM_PROMPT = """You are an intent classification node in a Pharmaceutical Customer Complaint Management System (CCMS).
Determine the intent of the user message.

Possible classifications:
- "log_new": User is describing a new customer complaint with actual product/batch/defect details.
- "edit_existing": User is providing corrections, updates, or specifying missing details for an ALREADY active complaint (e.g. "sorry batch is X", "update quantity to Y", "the name of pharmacy is X").
- "document_upload": User uploaded a file or is asking to extract details from an attached document.
- "finalize": User explicitly requests to save, submit, lock, or finalize the complaint (e.g., "submit this complaint", "save complaint", "finalize").
- "query": User is asking general questions about the complaint, requesting a summary, asking about risk, asking for advice on the complaint.
- "conversational": User is greeting, saying hi, introducing themselves, making small talk, asking who you are, asking what you can do, or sending any message unrelated to complaint details.

IMPORTANT: Be conservative about "log_new" — only use it when the user is actually describing a complaint with product info, defects, or batch details. Greetings, introductions, questions about the system, and small talk are always "conversational".

Examples:
- "Hi" → conversational
- "Hello, my name is Nikhil" → conversational
- "What can you do?" → conversational
- "I have a complaint about Metformin batch BMX001" → log_new
- "Update the batch to BMX002" → edit_existing
- "The name of pharmacy is Nikhil" → edit_existing
- "Submit this complaint" → finalize
- "Save and submit complaint" → finalize

Return ONLY a JSON object with:
{"intent": "log_new" | "edit_existing" | "document_upload" | "finalize" | "query" | "conversational", "reasoning": "brief explanation"}
"""

async def intent_classifier_node(state: AgentState) -> AgentState:
    user_msg = state.get("user_message", "")
    has_complaint = bool(state.get("current_complaint"))
    has_file = state.get("has_file", False)

    if has_file and state.get("document_text"):
        state["intent"] = "document_upload"
        state["tool_selected"] = "document_extraction_tool"
        return state

    msg_lower = user_msg.strip().lower()

    # Fast-path 1: Submitting / Finalizing complaint
    finalize_phrases = ["submit this complaint", "submit complaint", "finalize complaint", "save complaint", "submit", "finalize"]
    if any(fp in msg_lower for fp in finalize_phrases):
        state["intent"] = "finalize"
        state["tool_selected"] = "finalize_complaint_tool"
        return state

    # Fast-path 2: Corrections / Field edits
    edit_phrases = ["sorry", "correction", "update", "change", "actually", "batch number is", "quantity is", "expiry is", "replace", "name of pharmacy", "pharmacy name"]
    if has_complaint and any(ep in msg_lower for ep in edit_phrases):
        state["intent"] = "edit_existing"
        state["tool_selected"] = "edit_complaint_tool"
        return state

    # Fast-path 3: Obvious greetings (strict prefix matching)
    greeting_patterns = [
        r"^(hi|hello|hey|hiya|howdy|yo|sup)(\s+.*)?$",
        r"^(good morning|good afternoon|good evening)(\s+.*)?$",
        r"^(who are you|what can you do|what are you|help me|how does this work)$"
    ]
    if len(msg_lower) < 60 and any(re.match(pattern, msg_lower) for pattern in greeting_patterns):
        state["intent"] = "conversational"
        state["tool_selected"] = "conversational_assistant"
        return state

    user_prompt = f"""Active Complaint Exists: {has_complaint}
User Message: "{user_msg}"
Has Attached File: {has_file}
"""
    result = await groq_service.generate_json(
        system_prompt=INTENT_SYSTEM_PROMPT,
        user_prompt=user_prompt,
        model=groq_service.fast_model
    )
    
    intent = result.get("intent", "log_new")
    state["intent"] = intent
    
    if intent == "log_new":
        state["tool_selected"] = "log_complaint_tool"
    elif intent == "edit_existing":
        state["tool_selected"] = "edit_complaint_tool"
    elif intent == "document_upload":
        state["tool_selected"] = "document_extraction_tool"
    elif intent == "conversational":
        state["tool_selected"] = "conversational_assistant"
    elif intent == "finalize":
        state["tool_selected"] = "finalize_complaint_tool"
    else:
        state["tool_selected"] = "query_tool"

    return state
