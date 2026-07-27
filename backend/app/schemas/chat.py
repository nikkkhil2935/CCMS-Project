from pydantic import BaseModel
from typing import Optional, List, Dict, Any

class ChatMessageSchema(BaseModel):
    id: str
    role: str  # user | assistant
    content: str
    timestamp: str
    tool_used: Optional[str] = None
    fields_updated: Optional[List[str]] = None

class ChatRequest(BaseModel):
    session_id: Optional[str] = None
    complaint_id: Optional[str] = None
    message: str
    stream: bool = True

class ChatSessionResponse(BaseModel):
    id: str
    complaint_id: Optional[str] = None
    messages: List[Dict[str, Any]] = []

    class Config:
        from_attributes = True
