from langgraph.graph import StateGraph, END
from app.agents.state import AgentState
from app.agents.nodes.intent_classifier import intent_classifier_node
from app.agents.nodes.log_complaint import log_complaint_node
from app.agents.nodes.edit_complaint import edit_complaint_node
from app.agents.nodes.document_extractor import document_extractor_node
from app.agents.nodes.risk_assessor import risk_assessor_node
from app.agents.nodes.conversational import conversational_node
from app.agents.nodes.finalize_complaint import finalize_complaint_node
from app.tools.groq_client import groq_service

async def query_node(state: AgentState) -> AgentState:
    user_msg = state.get("user_message", "")
    current_complaint = state.get("current_complaint")
    
    system_prompt = """You are AIVOA Co-Pilot, an AI customer complaint assistant for pharmaceutical QA teams.
Answer the user's question clearly, concisely, and professionally.
If asked to summarize the active complaint, provide a clear executive summary for QA review."""
    
    context = f"User Question: {user_msg}\nActive Complaint: {current_complaint}"
    response_text = await groq_service.generate_text(system_prompt, context, model=groq_service.smart_model)
    
    state["ai_response_text"] = response_text
    state["extracted_fields"] = current_complaint
    state["updated_fields"] = []
    return state

def route_by_intent(state: AgentState) -> str:
    intent = state.get("intent", "log_new")
    if intent == "conversational":
        return "conversational_node"
    elif intent == "finalize":
        return "finalize_complaint"
    elif intent == "edit_existing":
        return "edit_complaint"
    elif intent == "document_upload":
        return "document_extractor"
    elif intent == "query":
        return "query_node"
    else:
        return "log_complaint"

# Build LangGraph workflow
workflow = StateGraph(AgentState)

workflow.add_node("intent_classifier", intent_classifier_node)
workflow.add_node("log_complaint", log_complaint_node)
workflow.add_node("edit_complaint", edit_complaint_node)
workflow.add_node("document_extractor", document_extractor_node)
workflow.add_node("risk_assessor", risk_assessor_node)
workflow.add_node("query_node", query_node)
workflow.add_node("conversational_node", conversational_node)
workflow.add_node("finalize_complaint", finalize_complaint_node)

workflow.set_entry_point("intent_classifier")

workflow.add_conditional_edges(
    "intent_classifier",
    route_by_intent,
    {
        "log_complaint": "log_complaint",
        "edit_complaint": "edit_complaint",
        "document_extractor": "document_extractor",
        "query_node": "query_node",
        "conversational_node": "conversational_node",
        "finalize_complaint": "finalize_complaint"
    }
)

workflow.add_edge("log_complaint", "risk_assessor")
workflow.add_edge("edit_complaint", "risk_assessor")
workflow.add_edge("document_extractor", "risk_assessor")
workflow.add_edge("risk_assessor", END)
workflow.add_edge("query_node", END)
workflow.add_edge("conversational_node", END)
workflow.add_edge("finalize_complaint", END)

agent_app = workflow.compile()
