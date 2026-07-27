import React, { useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import { addMessage, setIsStreaming, setActiveTool, setError } from '../../store/chatSlice';
import { updateFields, setRiskAssessment, setDuplicateAlerts } from '../../store/complaintSlice';
import { Send, Paperclip, Loader2, Sparkles, FileUp } from 'lucide-react';
import axios from 'axios';

export const ChatInput: React.FC = () => {
  const [input, setInput] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const dispatch = useDispatch();
  const isStreaming = useSelector((state: RootState) => state.chat.isStreaming);
  const sessionId = useSelector((state: RootState) => state.chat.sessionId);
  const complaintId = useSelector((state: RootState) => state.complaint.complaintId);

  const samplePrompts = [
    { label: 'FDF Complaint', text: 'Apollo Pharmacy reported discolored capsules in amoxicillin 500 mg. They received complaint from a patient.' },
    { label: 'Edit Batch', text: 'Sorry, the batch number is BMX24602 and the affected quantity is 48 capsules.' },
    { label: 'API Contamination', text: 'Cipla QA team reported contamination in atorvastatin calcium API batch ATV251104B. Black particles in 10 kg material.' },
  ];

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || input;
    if (!text.trim() || isStreaming) return;

    const userMsgId = `user-${Date.now()}`;
    dispatch(addMessage({
      id: userMsgId,
      role: 'user',
      content: text,
      timestamp: new Date().toISOString()
    }));

    if (!textToSend) setInput('');
    dispatch(setIsStreaming(true));

    try {
      const response = await fetch('/api/v1/chat/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionId,
          complaint_id: complaintId,
          message: text,
          stream: true
        })
      });

      if (!response.body) throw new Error('ReadableStream not supported');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              
              if (data.type === 'tool_selected') {
                dispatch(setActiveTool(data.tool));
              } else if (data.type === 'complaint_update') {
                dispatch(updateFields({
                  complaint: data.complaint,
                  fields: data.updated_fields || []
                }));
              } else if (data.type === 'risk_assessment') {
                dispatch(setRiskAssessment(data.assessment));
              } else if (data.type === 'duplicate_alert') {
                dispatch(setDuplicateAlerts(data.duplicates || []));
              } else if (data.type === 'chat_message') {
                dispatch(addMessage({
                  id: `ai-${Date.now()}`,
                  role: 'assistant',
                  content: data.message,
                  timestamp: new Date().toISOString(),
                  tool_used: data.tool_used,
                  fields_updated: data.fields_updated
                }));
              }
            } catch (err) {
              console.error('Error parsing SSE event:', err);
            }
          }
        }
      }
    } catch (err: any) {
      dispatch(setError(err.message || 'Error processing request'));
    } finally {
      dispatch(setIsStreaming(false));
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    dispatch(setIsStreaming(true));
    dispatch(addMessage({
      id: `user-upload-${Date.now()}`,
      role: 'user',
      content: `[Uploading Document: ${file.name}]`,
      timestamp: new Date().toISOString()
    }));

    const formData = new FormData();
    formData.append('file', file);
    if (sessionId) formData.append('session_id', sessionId);
    if (complaintId) formData.append('complaint_id', complaintId);

    try {
      const response = await fetch('/api/v1/chat/upload-document', {
        method: 'POST',
        body: formData
      });

      if (!response.body) throw new Error('Failed to parse document stream');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.type === 'complaint_update') {
                dispatch(updateFields({
                  complaint: data.complaint,
                  fields: data.updated_fields || []
                }));
              } else if (data.type === 'risk_assessment') {
                dispatch(setRiskAssessment(data.assessment));
              } else if (data.type === 'chat_message') {
                dispatch(addMessage({
                  id: `ai-${Date.now()}`,
                  role: 'assistant',
                  content: data.message,
                  timestamp: new Date().toISOString(),
                  tool_used: 'document_extraction_tool',
                  fields_updated: data.fields_updated
                }));
              }
            } catch (err) {
              console.error(err);
            }
          }
        }
      }
    } catch (err: any) {
      dispatch(setError(err.message || 'File processing failed'));
    } finally {
      dispatch(setIsStreaming(false));
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="p-4 bg-white border-t border-gray-200 space-y-3">
      {/* Sample Quick Prompt Chips */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-1 no-scrollbar">
        <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider shrink-0 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-brand-600" /> Prompts:
        </span>
        {samplePrompts.map((p, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(p.text)}
            disabled={isStreaming}
            className="text-[11px] font-medium bg-gray-100 hover:bg-brand-50 hover:text-brand-700 hover:border-brand-200 text-gray-700 px-2.5 py-1 rounded-full border border-gray-200 whitespace-nowrap transition shrink-0"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Main Input Controls */}
      <div className="flex items-center space-x-2 bg-gray-50 border border-gray-300 rounded-xl px-3 py-1.5 focus-within:ring-2 focus-within:ring-brand-500 focus-within:bg-white transition">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileUpload}
          accept=".pdf,.eml,.msg,.txt"
          className="hidden"
        />
        
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isStreaming}
          title="Upload PDF or Email complaint file"
          className="text-gray-500 hover:text-brand-600 p-1.5 rounded-lg hover:bg-gray-200 transition shrink-0"
        >
          <Paperclip className="w-4 h-4" />
        </button>

        <textarea
          rows={1}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSendMessage();
            }
          }}
          placeholder="Describe a complaint, type corrections (e.g. 'sorry batch is X'), or ask a question..."
          className="flex-1 bg-transparent border-none text-xs text-gray-900 focus:outline-none resize-none py-1.5"
        />

        <button
          onClick={() => handleSendMessage()}
          disabled={!input.trim() || isStreaming}
          className="bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white p-2 rounded-lg transition shrink-0 shadow-xs"
        >
          {isStreaming ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
};
