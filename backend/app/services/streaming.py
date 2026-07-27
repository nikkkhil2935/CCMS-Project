import json
from datetime import datetime, date
from uuid import UUID
from typing import Any, Dict

class CustomJSONEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, (datetime, date)):
            return obj.isoformat()
        if isinstance(obj, UUID):
            return str(obj)
        return super().default(obj)

def format_sse(event_type: str, payload: Dict[str, Any]) -> str:
    """Formats event data into standard Server-Sent Event (SSE) structure."""
    data_dict = {"type": event_type, **payload}
    return f"data: {json.dumps(data_dict, cls=CustomJSONEncoder)}\n\n"
