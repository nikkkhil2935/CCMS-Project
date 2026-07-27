export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  tool_used?: string;
  fields_updated?: string[];
}

export interface SSEEvent {
  type: 'tool_selected' | 'complaint_update' | 'risk_assessment' | 'duplicate_alert' | 'chat_message' | 'done' | 'error';
  tool?: string;
  complaint?: Record<string, any>;
  updated_fields?: string[];
  assessment?: Record<string, any>;
  duplicates?: Array<{ id: string; number: string; batch: string; product: string }>;
  message?: string;
  fields_updated?: string[];
  session_id?: string;
  complaint_id?: string;
  error?: string;
}
