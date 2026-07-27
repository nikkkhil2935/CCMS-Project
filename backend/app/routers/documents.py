import os
import uuid
import asyncio
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.database import get_db
from app.models.complaint import Document
from app.tools.document_parser import parse_document
from app.services.session_service import get_or_create_session, append_message_to_session
from app.services.complaint_service import create_complaint, update_complaint, get_complaint_by_id
from app.services.streaming import format_sse
from app.agents.graph import agent_app

router = APIRouter(prefix="/chat", tags=["Documents"])

@router.post("/upload-document")
async def upload_document(
    file: UploadFile = File(...),
    session_id: Optional[str] = Form(None),
    complaint_id: Optional[str] = Form(None),
    db: AsyncSession = Depends(get_db)
):
    session = await get_or_create_session(db, session_id)
    s_id = session.id
    
    # Save file to upload directory
    file_ext = os.path.splitext(file.filename)[1]
    unique_filename = f"{uuid.uuid4()}{file_ext}"
    file_path = os.path.join(settings.UPLOAD_DIR, unique_filename)
    
    content = await file.read()
    with open(file_path, "wb") as f:
        f.write(content)

    # Extract text from document
    extracted_text = parse_document(file_path, file.filename)
    
    # Create Document record
    doc_record = Document(
        id=str(uuid.uuid4()),
        filename=file.filename,
        file_type=file_ext.replace(".", ""),
        file_path=file_path,
        extracted_text=extracted_text
    )
    db.add(doc_record)
    await db.commit()

    # User message in session
    user_msg = f"[Uploaded Document: {file.filename}] Please extract all complaint details from this file."
    await append_message_to_session(db, s_id, "user", user_msg)

    # Fetch active complaint dict if exists
    current_complaint_dict = None
    target_c_id = complaint_id or session.complaint_id
    if target_c_id:
        c_obj = await get_complaint_by_id(db, target_c_id)
        if c_obj:
            current_complaint_dict = {
                c.name: getattr(c_obj, c.name) 
                for c in c_obj.__table__.columns
            }

    async def event_generator():
        nonlocal target_c_id
        yield format_sse("tool_selected", {"tool": "document_extraction_tool"})
        await asyncio.sleep(0.1)

        initial_state = {
            "messages": session.messages or [],
            "session_id": s_id,
            "user_message": user_msg,
            "complaint_id": target_c_id,
            "current_complaint": current_complaint_dict,
            "has_file": True,
            "document_text": extracted_text,
            "document_filename": file.filename,
            "intent": "document_upload",
            "tool_selected": "document_extraction_tool",
            "extracted_fields": None,
            "updated_fields": None,
            "risk_assessment": None,
            "ai_response_text": None,
            "next_action": "continue"
        }

        final_state = await agent_app.ainvoke(initial_state)

        extracted_fields = final_state.get("extracted_fields") or {}
        updated_field_keys = final_state.get("updated_fields") or []
        risk_assessment = final_state.get("risk_assessment") or {}
        ai_response_text = final_state.get("ai_response_text") or f"Successfully extracted details from {file.filename}."

        active_complaint = None
        if extracted_fields:
            if target_c_id and current_complaint_dict:
                merged = dict(extracted_fields)
                if risk_assessment:
                    merged.update(risk_assessment)
                merged["source_document_id"] = doc_record.id
                merged["source"] = "document"
                active_complaint = await update_complaint(db, target_c_id, merged)
            else:
                init_payload = dict(extracted_fields)
                if risk_assessment:
                    init_payload.update(risk_assessment)
                init_payload["source_document_id"] = doc_record.id
                init_payload["source"] = "document"
                active_complaint = await create_complaint(db, init_payload, session_id=s_id)
                target_c_id = active_complaint.id
                session.complaint_id = target_c_id
                await db.commit()

            complaint_snapshot = {
                c.name: getattr(active_complaint, c.name) 
                for c in active_complaint.__table__.columns
            }
            yield format_sse("complaint_update", {
                "complaint": complaint_snapshot,
                "updated_fields": updated_field_keys
            })
            await asyncio.sleep(0.2)

        if risk_assessment:
            yield format_sse("risk_assessment", {"assessment": risk_assessment})
            await asyncio.sleep(0.1)

        yield format_sse("chat_message", {
            "message": ai_response_text,
            "tool_used": "document_extraction_tool",
            "fields_updated": updated_field_keys
        })
        await asyncio.sleep(0.1)

        await append_message_to_session(
            db, s_id, "assistant", ai_response_text,
            tool_used="document_extraction_tool", fields_updated=updated_field_keys
        )

        yield format_sse("done", {
            "session_id": s_id,
            "complaint_id": target_c_id
        })

    return StreamingResponse(event_generator(), media_type="text/event-stream")
