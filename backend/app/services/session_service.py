import uuid
from datetime import datetime
from typing import Optional, Dict, Any, List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.models.complaint import ChatSession

async def get_or_create_session(db: AsyncSession, session_id: Optional[str] = None) -> ChatSession:
    if session_id:
        stmt = select(ChatSession).where(ChatSession.id == session_id)
        res = await db.execute(stmt)
        session = res.scalars().first()
        if session:
            return session

    new_session = ChatSession(
        id=session_id or str(uuid.uuid4()),
        messages=[]
    )
    db.add(new_session)
    await db.commit()
    await db.refresh(new_session)
    return new_session

async def append_message_to_session(
    db: AsyncSession,
    session_id: str,
    role: str,
    content: str,
    tool_used: Optional[str] = None,
    fields_updated: Optional[List[str]] = None
) -> ChatSession:
    stmt = select(ChatSession).where(ChatSession.id == session_id)
    res = await db.execute(stmt)
    session = res.scalars().first()
    
    if not session:
        session = ChatSession(id=session_id, messages=[])
        db.add(session)

    msg_entry = {
        "id": str(uuid.uuid4()),
        "role": role,
        "content": content,
        "timestamp": datetime.utcnow().isoformat(),
        "tool_used": tool_used,
        "fields_updated": fields_updated or []
    }
    
    current_msgs = list(session.messages or [])
    current_msgs.append(msg_entry)
    session.messages = current_msgs
    session.updated_at = datetime.utcnow()
    
    await db.commit()
    await db.refresh(session)
    return session
