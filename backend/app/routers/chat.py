import json
import asyncio
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas.chat import ChatRequest
from app.services.session_service import get_or_create_session, append_message_to_session
from app.services.complaint_service import (
    create_complaint, update_complaint, get_complaint_by_id, find_duplicate_complaints
)
from app.services.streaming import format_sse
from app.agents.graph import agent_app

router = APIRouter(prefix="/chat", tags=["Chat"])

@router.post("/message")
async def chat_message(
    req: ChatRequest,
    db: AsyncSession = Depends(get_db)
):
    session = await get_or_create_session(db, req.session_id)
    session_id = session.id
    
    # Save user message
    await append_message_to_session(db, session_id, "user", req.message)

    # Fetch active complaint if provided
    current_complaint_dict = None
    target_complaint_id = req.complaint_id or session.complaint_id
    
    if target_complaint_id:
        complaint_obj = await get_complaint_by_id(db, target_complaint_id)
        if complaint_obj:
            current_complaint_dict = {
                c.name: getattr(complaint_obj, c.name) 
                for c in complaint_obj.__table__.columns
            }

    async def event_generator():
        nonlocal target_complaint_id
        yield format_sse("tool_selected", {"tool": "intent_classifier_node"})
        await asyncio.sleep(0.1)

        # Prepare initial state for agent
        initial_state = {
            "messages": session.messages or [],
            "session_id": session_id,
            "user_message": req.message,
            "complaint_id": target_complaint_id,
            "current_complaint": current_complaint_dict,
            "has_file": False,
            "document_text": None,
            "document_filename": None,
            "intent": None,
            "tool_selected": None,
            "extracted_fields": None,
            "updated_fields": None,
            "risk_assessment": None,
            "ai_response_text": None,
            "next_action": "continue"
        }

        # Execute LangGraph agent workflow
        final_state = await agent_app.ainvoke(initial_state)

        tool_used = final_state.get("tool_selected")
        yield format_sse("tool_selected", {"tool": tool_used})
        await asyncio.sleep(0.1)

        extracted_fields = final_state.get("extracted_fields") or {}
        updated_field_keys = final_state.get("updated_fields") or []
        risk_assessment = final_state.get("risk_assessment") or {}
        ai_response_text = final_state.get("ai_response_text") or "Processed request."

        # Save or update complaint in database
        active_complaint = None
        if extracted_fields and final_state.get("intent") in ["log_new", "document_upload"]:
            if target_complaint_id and current_complaint_dict:
                # Merge into existing draft
                merged = dict(extracted_fields)
                if risk_assessment:
                    merged.update(risk_assessment)
                active_complaint = await update_complaint(db, target_complaint_id, merged)
            else:
                # Create brand new complaint
                init_payload = dict(extracted_fields)
                if risk_assessment:
                    init_payload.update(risk_assessment)
                active_complaint = await create_complaint(db, init_payload, session_id=session_id)
                target_complaint_id = active_complaint.id
                session.complaint_id = target_complaint_id
                await db.commit()
                
        elif extracted_fields and final_state.get("intent") == "edit_existing" and target_complaint_id:
            update_payload = dict(extracted_fields)
            if risk_assessment:
                update_payload.update(risk_assessment)
            active_complaint = await update_complaint(db, target_complaint_id, update_payload)

        # Stream progressive field updates for UI animation
        if extracted_fields:
            complaint_snapshot = {}
            if active_complaint:
                complaint_snapshot = {
                    c.name: getattr(active_complaint, c.name) 
                    for c in active_complaint.__table__.columns
                }
            else:
                complaint_snapshot = extracted_fields
                
            yield format_sse("complaint_update", {
                "complaint": complaint_snapshot,
                "updated_fields": updated_field_keys
            })
            await asyncio.sleep(0.2)

        # Stream Risk Assessment
        if risk_assessment:
            yield format_sse("risk_assessment", {"assessment": risk_assessment})
            await asyncio.sleep(0.1)

        # Check for potential duplicates
        duplicates = []
        if active_complaint and (active_complaint.batch_number or active_complaint.product_name):
            dups = await find_duplicate_complaints(db, active_complaint.batch_number, active_complaint.product_name)
            duplicates = [
                {"id": d.id, "number": d.complaint_number, "batch": d.batch_number, "product": d.product_name}
                for d in dups if d.id != active_complaint.id
            ]
        if duplicates:
            yield format_sse("duplicate_alert", {"duplicates": duplicates})
            await asyncio.sleep(0.1)

        # Stream assistant message text
        yield format_sse("chat_message", {
            "message": ai_response_text,
            "tool_used": tool_used,
            "fields_updated": updated_field_keys
        })
        await asyncio.sleep(0.1)

        # Save assistant message to session database
        await append_message_to_session(
            db, session_id, "assistant", ai_response_text,
            tool_used=tool_used, fields_updated=updated_field_keys
        )

        yield format_sse("done", {
            "session_id": session_id,
            "complaint_id": target_complaint_id
        })

    return StreamingResponse(event_generator(), media_type="text/event-stream")
